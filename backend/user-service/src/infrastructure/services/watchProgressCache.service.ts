import { ICacheData, Cache } from '@application/ports/ICacheData.port';
import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppError } from '@packages/pattern';
import { REDIS_CLIENT, RedisService } from '@packages/redis';
import Redis from 'ioredis';
import { Result } from 'neverthrow';
import z from 'zod';

@Injectable()
export class WatchHistoryCacheService implements ICacheData {
  constructor(
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
    private readonly redisService: RedisService,
    private readonly configService: ConfigService,
  ) {}

  async setMultiCache(cache: Cache[]): Promise<void> {
    if (cache.length === 0) return;

    const pipeline = this.redis.pipeline();

    for (const item of cache) {
      if (item.ttl > 0) {
        pipeline.set(item.key, item.value, 'EX', item.ttl);
      } else {
        pipeline.set(item.key, item.value);
      }
    }

    await pipeline.exec();
  }

  getWatchCacheTtl(): number {
    return this.configService.getOrThrow<number>('redis.watchCacheTtl');
  }

  getEpisodeTtl(): number {
    return this.configService.getOrThrow<number>('redis.episodeCacheTtl');
  }

  async setCacheData(key: string, value: string, ttl?: number): Promise<void> {
    await this.redisService.set(key, value, ttl);
  }

  async getCacheData<T>(
    key: string,
    schema: z.ZodType<T>,
  ): Promise<Result<T | null, AppError>> {
    return await this.redisService.get(key, schema);
  }

  async getSaddWatchDirty(key: string): Promise<string[] | null> {
    return await this.redisService.getSadd(key);
  }

  async setSaddWatchDirty(key: string, value: string): Promise<number> {
    return await this.redisService.setSadd(key, value);
  }

  async removeSaddWatchDirty(key: string, values: string[]): Promise<number> {
    return await this.redisService.removeSadd(key, values);
  }
}
