import { Inject, Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';
import Redis from 'ioredis';

@Injectable()
export class RedisService extends Redis implements OnModuleDestroy {
  constructor(
    config: ConfigService,
    @Inject(LOGGER_TOKEN) private readonly logger: ILogger,
  ) {
    super({
      host: config.getOrThrow<string>('redis.host'),
      port: config.getOrThrow<number>('redis.port'),
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      commandTimeout: 2000,
    });
  }

  async onModuleInit() {
    await this.connect();
    this.logger.info('Successfully connected to user-redis');
  }

  onModuleDestroy() {
    this.disconnect();
  }
}
