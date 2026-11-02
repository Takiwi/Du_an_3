import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';
import { RedisService } from '@packages/redis';

export interface ICache {
  getOrSet<T>(key: string, dbCallback: () => Promise<T>): Promise<T>;
  safeSet(key: string, value: string, ttlSeconds: number): Promise<boolean>;
  safeDel(key: string): Promise<boolean>;
}

@Injectable()
export class CacheService implements ICache {
  constructor(
    @Inject(LOGGER_TOKEN) private readonly logger: ILogger,
    private readonly configService: ConfigService,
    private readonly redisService: RedisService,
  ) {}

  async getOrSet<T>(key: string, dbCallback: () => Promise<T>): Promise<T> {
    try {
      const cacheData = await this.redisService.get(key);
      if (cacheData) return JSON.parse(cacheData) as T;
    } catch (error) {
      this.logger.warn(
        `[Redis GET Failed] Key: ${key}. Chuyển hướng sang DB. Error: ${error instanceof Error ? error.message : String(error)}`,
      );
    }

    const dbData = await dbCallback();
    const ttlSeconds = this.configService.getOrThrow<number>('redis.ttlCache');

    if (dbData !== null && dbData !== undefined) {
      this.safeSet(key, JSON.stringify(dbData), ttlSeconds).catch(() => {});
    }

    return dbData;
  }

  async safeSet(
    key: string,
    value: string,
    ttlSeconds: number,
  ): Promise<boolean> {
    try {
      await this.redisService.set(key, value, ttlSeconds);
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
      await this.redisService.del(key);
      return true;
    } catch (error) {
      this.logger.warn(
        `[Redis DEL Failed] Key: ${key}. Error: ${error instanceof Error ? error.message : String(error)}`,
      );
      return false;
    }
  }
}
