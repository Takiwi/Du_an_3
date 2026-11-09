import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { REDIS_CLIENT, RedisModule } from '@packages/redis';
import { ThrottlerModule } from '@nestjs/throttler';
import { ThrottlerStorageRedisService } from '@nest-lab/throttler-storage-redis';
import Redis from 'ioredis';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { getPrefix } from './helpers/getPrefix.helper';
import { PrefixThrottlerGuard } from './guards/prefixThrottler.guard';
import { STRICT_KEY } from './decorators/strictThrottle.decorator';
import { ConfigModule } from '@nestjs/config';
import appConfig from './configs/app.config';
import routeConfig from './configs/route.config';
import { AppLoggerModule } from '@packages/logging';
import { HealthController } from './controllers/api.controller';
import { ApiGateWayFilter } from './filters/apiGateway.filter';
import redisConfig from './configs/redis.config';
import { ProxyController } from './proxy/proxy.controller';
import { ClsModule, RequestIdMiddleware } from '@packages/request-context';
import { PREFIX_LIMITS } from '@contracts/routeLimits.contract';
import { FormatResponse } from './interceptors/formatResponse.interceptor';

@Module({
  imports: [
    ThrottlerModule.forRootAsync({
      imports: [RedisModule.register()],
      inject: [REDIS_CLIENT],
      useFactory: (redis: Redis) => ({
        throttlers: [
          ...Object.entries(PREFIX_LIMITS).map(([prefix, limit]) => ({
            name: prefix,
            ttl: 60_000,
            limit,
            skipIf: (ctx) => getPrefix(ctx) !== prefix,
          })),
          {
            name: 'default',
            ttl: 60_000,
            limit: 100,
            skipIf: (ctx) => Object.hasOwn(PREFIX_LIMITS, getPrefix(ctx)),
          },
          {
            name: 'strict',
            ttl: 60_000,
            limit: 5,
            skipIf: (ctx) => !Reflect.getMetadata(STRICT_KEY, ctx.getHandler()),
          },
        ],
        storage: new ThrottlerStorageRedisService(redis),
      }),
    }),
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, routeConfig, redisConfig],
    }),
    AppLoggerModule.forRoot('API_GATEWAY'),
    ClsModule,
  ],
  controllers: [HealthController, ProxyController],
  providers: [
    { provide: APP_INTERCEPTOR, useClass: FormatResponse },
    { provide: APP_GUARD, useClass: PrefixThrottlerGuard },
    { provide: APP_FILTER, useClass: ApiGateWayFilter },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
