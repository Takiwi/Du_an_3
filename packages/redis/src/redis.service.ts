import { Inject, Injectable } from "@nestjs/common";
import Redis, { ChainableCommander } from "ioredis";
import { REDIS_CLIENT } from "./redis.constants";
import z from "zod";
import { err, ok, Result } from "neverthrow";
import { AppError } from "@packages/pattern";
@Injectable()
export class RedisService {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  async set(key: string, value: string, ttl?: number) {
    if (ttl) {
      return await this.redis.set(key, value, "EX", ttl);
    }

    return await this.redis.set(key, value);
  }

  async get<T>(
    key: string,
    schema: z.ZodType<T>,
  ): Promise<Result<T | null, AppError>> {
    try {
      const rawData = await this.redis.get(key);

      if (!rawData) return ok(null);

      const payload = JSON.parse(rawData);
      const parsedJson = schema.safeParse(payload);

      if (parsedJson.error)
        return err(
          new AppError("CONVERT_FAIL", "Cannot convert cache data from redis"),
        );

      return ok(parsedJson.data);
    } catch (error) {
      return err(new AppError("CONVERT_FAIL", `${String(error)}`));
    }
  }

  async del(key: string) {
    return await this.redis.del(key);
  }

  async exists(key: string) {
    return await this.redis.exists(key);
  }

  async getSadd(key: string): Promise<string[]> {
    const rawData = await this.redis.smembers(key);

    return rawData ?? [];
  }

  async setSadd(key: string, value: string): Promise<number> {
    return await this.redis.sadd(key, value);
  }

  async removeSadd(key: string, values?: string[]): Promise<number> {
    if (values) {
      if (values.length === 0) return 0;

      return await this.redis.srem(key, ...values);
    }

    return await this.redis.unlink(key);
  }
}
