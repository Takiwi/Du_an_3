import { Inject, Injectable } from '@nestjs/common';
import { err, ok, Result } from 'neverthrow';
import { AppError } from '@packages/pattern';
import {
  type IRefreshTokenRepository,
  RT_REPOSITORY_TOKEN,
} from '@domain/repositories/IRefreshToken.repository';
import {
  DATA_HASHER_TOKEN,
  type IDataHasher,
} from '../../ports/IDataHasher.port';
import { BLACKLIST_TOKEN, type IBlacklist } from '../../ports/IBlackList.port';
import {
  JWT_AUTHENTICATION_TOKEN,
  type IJwtAuthentication,
} from '../../ports/IJwtAuthentication.port';
import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';

@Injectable()
export class LogoutUseCase {
  constructor(
    @Inject(RT_REPOSITORY_TOKEN)
    private readonly refreshTokenRepository: IRefreshTokenRepository,
    @Inject(DATA_HASHER_TOKEN)
    private readonly cryptoService: IDataHasher,
    @Inject(BLACKLIST_TOKEN)
    private readonly blacklist: IBlacklist,
    @Inject(JWT_AUTHENTICATION_TOKEN)
    private readonly jwtAuthentication: IJwtAuthentication,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
  ) {}

  async execute(
    accessToken: string,
    refreshToken: string,
  ): Promise<Result<void, AppError>> {
    const hashedToken = this.cryptoService.hash(refreshToken);

    const result = await this.unitOfWork.runInTransaction(async () => {
      return await this.refreshTokenRepository.deleteByToken(hashedToken);
    });

    if (result.isErr()) return err(result.error);

    const { exp, jti } = this.jwtAuthentication.getExpAndJti(accessToken);

    const nowInSeconds = Math.floor(Date.now() / 1000);
    const ttlInSeconds = exp - nowInSeconds;

    await this.blacklist.insertToken(jti, accessToken, ttlInSeconds);
    return ok();
  }
}
