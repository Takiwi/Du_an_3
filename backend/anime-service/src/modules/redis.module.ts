import {
  DynamicModule,
  Global,
  Module,
  OnApplicationShutdown,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis, { RedisOptions } from 'ioredis';

@Global()
@Module({})
export class RedisModule implements OnApplicationShutdown {
  private static redisClient: Redis;

  static registerAsync(): DynamicModule {
    const redisProvider = {
      provide: 'REDIS_CLIENT',
      useFactory: (configService: ConfigService) => {
        const redisOptions: RedisOptions = {
          host: configService.getOrThrow<string>('redis.host'),
          port: configService.getOrThrow<number>('redis.port'),
          retryStrategy: (times) => Math.min(times * 50, 2000),
          showFriendlyErrorStack:
            configService.getOrThrow<string>('app.nodeEnv') === 'dev',
        };

        const client = new Redis(redisOptions);
        RedisModule.redisClient = client;

        client.on('connect', () => console.log('Redis connected successfully'));
        client.on('error', (err) => console.error('Redis error:', err));

        return client;
      },
      inject: [ConfigService],
    };

    return {
      module: RedisModule,
      providers: [redisProvider],
      exports: ['REDIS_CLIENT', redisProvider],
    };
  }

  onApplicationShutdown() {
    if (RedisModule.redisClient) {
      RedisModule.redisClient.disconnect();
    }
  }
}
