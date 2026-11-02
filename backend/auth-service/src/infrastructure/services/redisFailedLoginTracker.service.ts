import { IFailedLoginTracker } from '@domain/ports/failedLoginTracker.interface';
import { AccountId } from '@domain/value-objects/accountId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { REDIS_CLIENT } from '@packages/redis';
import Redis from 'ioredis';

@Injectable()
export class RedisFailedLoginTracker implements IFailedLoginTracker {
  constructor(
    @Inject(REDIS_CLIENT)
    private readonly redis: Redis,
    private readonly configService: ConfigService,
  ) {}

  async resetCounter(accountId: AccountId): Promise<void> {
    const key = `failed_login:${accountId.toString()}`;

    await this.redis.del(key);
  }

  async incrementAndGet(accountId: AccountId): Promise<number> {
    const key = `failed_login:${accountId.toString()}`;
    const expiredIn = this.configService.getOrThrow<number>(
      'jwt.accessTokenExpiresIn',
    );

    const pipeline = this.redis.pipeline();
    pipeline.incr(key);
    pipeline.expire(key, expiredIn);

    const results = await pipeline.exec();
    const firstResult = results?.[0];

    if (!results || !firstResult || firstResult[0]) {
      throw firstResult?.[0] || new Error('Pipeline execution failed');
    }

    return firstResult[1] as number;
  }
}
