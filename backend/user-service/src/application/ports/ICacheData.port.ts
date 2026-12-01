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

  getSaddWatchDirty(key: string): Promise<string[] | null>;

  setSaddWatchDirty(key: string, value: string): Promise<number>;

  removeSaddWatchDirty(key: string, values: string[]): Promise<number>;

  setMultiCache(cache: Cache[]): Promise<void>;
}
