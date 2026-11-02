import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';
import { REDIS_CLIENT } from '@packages/redis';
import Redis from 'ioredis';

@Injectable()
export class RedisCache {
  constructor(
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
    @Inject(LOGGER_TOKEN) private readonly logger: ILogger,
    private readonly configService: ConfigService,
  ) {}

  async getOrSet<T>(key: string, db: () => Promise<T>) {
    try {
      const cacheData = await this.redis.get(key);

      if (cacheData) {
        return JSON.parse(cacheData) as T;
      }
    } catch (error) {
      this.logger.warn(
        `[Redis GET Failed] Key: ${key}. Error: ${error instanceof Error ? error.message : error}`,
      );
    }

    const databaseData = await db();
    const ttlSeconds = this.configService.getOrThrow<number>('redis.ttlCache');

    if (databaseData !== null && databaseData !== undefined) {
      this.safeSet(key, JSON.stringify(databaseData), ttlSeconds).catch(
        () => {},
      );
    }

    return databaseData;
  }

  async safeSet(
    key: string,
    value: string,
    ttlSeconds: number,
  ): Promise<boolean> {
    try {
      await this.redis.set(key, value, 'EX', ttlSeconds);
      return true;
    } catch (error) {
      this.logger.warn(
        `[Redis SET Failed] Key: ${key}. Error: ${error instanceof Error ? error.message : String(error)}`,
      );
      return false;
    }
  }

  async safeDel(key: string): Promise<boolean> {
    try {
      await this.redis.del(key);
      return true;
    } catch (error) {
      this.logger.warn(
        `[Redis DEL Failed] Key: ${key}. Error: ${error instanceof Error ? error.message : String(error)}`,
      );
      return false;
    }
  }
}
