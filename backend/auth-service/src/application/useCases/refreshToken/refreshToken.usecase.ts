import { AppError } from '@packages/pattern';
import { Inject, Injectable } from '@nestjs/common';
import {
  type IRefreshTokenRepository,
  RT_REPOSITORY_TOKEN,
} from '@domain/repositories/IRefreshToken.repository';
import {
  type IJwtAuthentication,
  JWT_AUTHENTICATION_TOKEN,
} from '../../ports/IJwtAuthentication.port';
import {
  DATA_HASHER_TOKEN,
  type IDataHasher,
} from '../../ports/IDataHasher.port';
import {
  type IAccountRepository,
  ACCOUNT_REPOSITORY_TOKEN,
} from '@domain/repositories/IAccount.repository';
import { AccountId } from '@domain/value-objects/accountId.vo';
import { RotateTokenOutput } from './refreshToken.contract';
import { err, ok, Result } from 'neverthrow';
import {
  type IRoleRepository,
  ROLE_REPOSITORY_TOKEN,
} from '@domain/repositories/IRole.repository';
import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';

@Injectable()
export class RefreshTokenUseCase {
  constructor(
    @Inject(JWT_AUTHENTICATION_TOKEN)
    private readonly jwtService: IJwtAuthentication,
    @Inject(RT_REPOSITORY_TOKEN)
    private readonly refreshTokenRepository: IRefreshTokenRepository,
    @Inject(DATA_HASHER_TOKEN)
    private readonly cryptoService: IDataHasher,
    @Inject(ACCOUNT_REPOSITORY_TOKEN)
    private readonly accountRepository: IAccountRepository,
    @Inject(ROLE_REPOSITORY_TOKEN)
    private readonly roleRepository: IRoleRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
  ) {}

  async execute(token: string): Promise<Result<RotateTokenOutput, AppError>> {
    // 1. Verify token
    const payload = await this.jwtService.verifyToken(token);

    // 2. Hash token
    const hashedToken = this.cryptoService.hash(token);

    // 3. Validate account in Auth repository
    const accountId = AccountId.reconstitute(payload.sub);

    const account = await this.accountRepository.findById(accountId);

    if (!account) {
      return err(new AppError('USER_NOT_FOUND', 'Account not found'));
    }

    if (account.getStatus().isLocked()) {
      return err(new AppError('USER_BANNED', 'The account has been banned'));
    }

    const result = await this.unitOfWork.runInTransaction(async () => {
      // 4. Find refresh token session in repository
      const hasRefreshToken =
        await this.refreshTokenRepository.findByToken(hashedToken);

      if (!hasRefreshToken) {
        return err(new AppError('REFRESH_TOKEN_NOT_FOUND', 'Not found token'));
      }

      // 5. Detect token reuse
      const reuseCheck = hasRefreshToken.isReuse(hashedToken);

      if (reuseCheck.isErr()) {
        await this.refreshTokenRepository.revokeAllForUser(
          hasRefreshToken.getAccountId(),
        );

        return err(reuseCheck.error);
      }

      return ok(hasRefreshToken);
    });

    if (result.isErr()) return err(result.error);

    // 6. get account role and permission
    const roles = await this.roleRepository.findManyRoleAndPermissionByIds(
      account.getRoleIds(),
    );

    if (roles.length === 0)
      return err(
        new AppError('ROLE_NOT_FOUND', `Account doesn't have any Role`),
      );

    const accountRoles = roles.map((role) => role.getRoleName());

    const permissions = [
      ...new Set(
        roles.flatMap((role) =>
          role
            .getPermission()
            .map((pr) => `${pr.getResource()}:${pr.getAction()}`),
        ),
      ),
    ];

    // 7. Generate new token pair
    const { accessToken, refreshToken } =
      await this.jwtService.generateTokenPair({
        sub: account.getId().toString(),
        roles: accountRoles,
        permissions: permissions,
      });

    // 8. Update old refresh token record
    const hashedNewRefreshToken = this.cryptoService.hash(refreshToken);
    await this.refreshTokenRepository.updateTokenAndTokensUsedByToken(
      hashedToken,
      hashedNewRefreshToken,
    );

    return ok({
      accessToken,
      refreshToken,
      refreshTokenExpiresAt: result.value.getExpiresAt(),
    });
  }
}
