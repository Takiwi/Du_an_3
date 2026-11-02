import { DynamicModule, Global, Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { ILogger, LOGGER_TOKEN } from "@packages/logging";
import Redis from "ioredis";
import { REDIS_CLIENT } from "./redis.constants";
import { RedisService } from "./redis.service";

export { REDIS_CLIENT } from "./redis.constants";

@Global()
@Module({})
export class RedisModule {
  static register(): DynamicModule {
    return {
      module: RedisModule,
      providers: [
        RedisService,
        {
          provide: REDIS_CLIENT,
          inject: [ConfigService, { token: LOGGER_TOKEN, optional: true }],
          useFactory: (configService: ConfigService, logger?: ILogger) => {
            const redis = new Redis({
              host: configService.getOrThrow<string>("redis.host"),
              port: configService.getOrThrow<number>("redis.port"),
              retryStrategy: (times) => Math.min(times * 50, 2000),
              showFriendlyErrorStack:
                configService.getOrThrow<string>("app.nodeEnv") === "dev",
            });

            redis.on("connect", () => {
              logger?.info("Redis connected");
            });

            redis.on("error", (err) => {
              logger?.error("Redis error: ", err);
            });

            return redis;
          },
        },
      ],
      exports: [RedisService, REDIS_CLIENT],
    };
  }
}
