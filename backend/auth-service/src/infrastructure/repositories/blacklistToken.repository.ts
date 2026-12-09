import { IBlacklist } from '@application/ports/IBlackList.port';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RedisService } from '@packages/redis';

@Injectable()
export class BlacklistTokenRepository implements IBlacklist, OnModuleInit {
  private ACCESS_TOKEN_TTL!: number;

  constructor(
    private readonly redisService: RedisService,
    private readonly configService: ConfigService,
  ) {}

  onModuleInit() {
    this.ACCESS_TOKEN_TTL = this.configService.getOrThrow<number>(
      'jwt.accessTokenExpiresIn',
    );
  }

  async insertToken(
    tokenId: string,
    accessToken: string,
    ttlInSeconds: number,
  ): Promise<void> {
    const key = `blacklist-access-token:${tokenId}`;

    await this.redisService.set(key, accessToken, ttlInSeconds);
  }

  async insertBanAccount(accountId: string) {
    const key = `blacklist-account:${accountId}`;

    await this.redisService.set(key, '1', this.ACCESS_TOKEN_TTL);
  }
}
