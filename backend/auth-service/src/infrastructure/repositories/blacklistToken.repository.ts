import { IBlacklist } from '@application/ports/IBlackList.port';
import { Injectable } from '@nestjs/common';
import { RedisService } from '@packages/redis';

@Injectable()
export class BlacklistTokenRepository implements IBlacklist {
  constructor(private readonly redisService: RedisService) {}

  async insertToken(
    tokenId: string,
    accessToken: string,
    ttlInSeconds: number,
  ): Promise<void> {
    const key = `blacklist-access-token:${tokenId}`;

    await this.redisService.set(key, accessToken, ttlInSeconds);
  }
}
