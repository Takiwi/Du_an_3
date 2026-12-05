import { AppError } from '@packages/pattern';
import { Result } from 'neverthrow';
import z from 'zod';

export const CACHE_DATA = 'ICacheData';

export interface Cache {
  key: string;
  value: string;
  ttl: number;
}

export interface ICacheData {
  getWatchCacheTtl(): number;
  getEpisodeTtl(): number;

  setCacheData(key: string, value: string, ttl?: number): Promise<void>;

  getCacheData<T>(
    key: string,
    schema: z.ZodType<T>,
  ): Promise<Result<T | null, AppError>>;

  getSadd(key: string): Promise<string[] | null>;

  setSadd(key: string, value: string, ttl?: number): Promise<number>;

  removeSadd(key: string, values?: string[]): Promise<number>;

  setMultiCache(cache: Cache[]): Promise<void>;

  removeCacheData(keys: string[]): Promise<number>;
}
