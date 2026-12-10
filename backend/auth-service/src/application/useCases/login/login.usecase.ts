import { Inject, Injectable } from '@nestjs/common';
import {
  type IPasswordHasher,
  PASSWORD_HASHER_TOKEN,
} from '../../ports/IPasswordHasher.port';
import { LoginInput, LoginOutput } from './login.contract';
import {
  type IAccountRepository,
  ACCOUNT_REPOSITORY_TOKEN,
} from '@domain/repositories/IAccount.repository';
import { AppError } from '@packages/pattern';
import {
  type IJwtAuthentication,
  JWT_AUTHENTICATION_TOKEN,
} from '../../ports/IJwtAuthentication.port';
import {
  type IRefreshTokenRepository,
  RT_REPOSITORY_TOKEN,
} from '@domain/repositories/IRefreshToken.repository';
import { RefreshToken } from '@domain/entities/refreshToken/refreshToken.entity';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';
import {
  FAILED_LOGIN_TRACKER_TOKEN,
  type IFailedLoginTracker,
} from '@domain/ports/failedLoginTracker.interface';
import { ok, err, Result } from 'neverthrow';
import {
  type IRoleRepository,
  ROLE_REPOSITORY_TOKEN,
} from '@domain/repositories/IRole.repository';
import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';

@Injectable()
export class LoginUseCase {
  constructor(
    @Inject(ACCOUNT_REPOSITORY_TOKEN)
    private readonly accountRepository: IAccountRepository,
    @Inject(PASSWORD_HASHER_TOKEN)
    private readonly passwordHasher: IPasswordHasher,
    @Inject(JWT_AUTHENTICATION_TOKEN)
    private readonly jwtAuth: IJwtAuthentication,
    @Inject(RT_REPOSITORY_TOKEN)
    private readonly refreshTokenRepository: IRefreshTokenRepository,
    @Inject(FAILED_LOGIN_TRACKER_TOKEN)
    private readonly failedLoginTracker: IFailedLoginTracker,
    @Inject(ROLE_REPOSITORY_TOKEN)
    private readonly roleRepository: IRoleRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
    @Inject(LOGGER_TOKEN)
    private readonly logger: ILogger,
  ) {}

  async execute(dto: LoginInput): Promise<Result<LoginOutput, AppError>> {
    // 1. check email or username
    const account = await this.accountRepository.findByEmailOrUsername(
      dto.email,
    );

    if (!account) {
      return err(new AppError('EMAIL_NOT_FOUND', `Not found ${dto.email}`));
    }

    // 2. check status
    if (account.getStatus().isLocked()) {
      return err(
        new AppError('ACCOUNT_LOCKED', 'The account has been clocked'),
      );
    }

    // 3. check password
    const isMatch = await this.passwordHasher.compare(
      dto.password,
      account.getPassword().toString(),
    );

    if (!isMatch) {
      // 3.1. check login count
      const attempts = await this.failedLoginTracker.incrementAndGet(
        account.getId(),
      );

      this.logger.warn(
        `[Login fail] - account ${account.getId().toString()} - Number of failed login attempts ${attempts}`,
      );

      const newStatus = account.getStatus().recordFailedLogin(attempts);

      // 3.2. Check whether you have exceeded the login limit.
      if (!account.getStatus().equals(newStatus)) {
        account.updateStatus(newStatus);

        await this.unitOfWork.runInTransaction(async () => {
          await this.accountRepository.updateStatusById(
            account.getId(),
            newStatus,
          );
        });

        return err(
          new AppError(
            'TOO_MANY_ATTEMPTS',
            'More than 5 unsuccessful login attempts',
          ),
        );
      }

      return err(
        new AppError('PASSWORD_DO_NOT_MATCH', 'Password do not match.'),
      );
    }

    // 4.  clear the failed login attempt counter in redis
    await this.failedLoginTracker.resetCounter(account.getId());

    // 5. get account role and permission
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

    // create token pair
    const { accessToken, refreshToken } = await this.jwtAuth.generateTokenPair({
      sub: account.getId().toString(),
      roles: accountRoles,
      permissions: permissions,
    });

    // save refresh token
    const newRefreshToken = RefreshToken.baseEntity({
      accountId: account.getId(),
      token: refreshToken,
      expiresAt: this.jwtAuth.getTokenExpiresIn('refresh'),
    });

    if (newRefreshToken.isErr()) {
      return err(newRefreshToken.error);
    }

    await this.unitOfWork.runInTransaction(async () => {
      await this.refreshTokenRepository.insertRefreshToken(
        newRefreshToken.value,
      );
    });

    return ok({
      accountId: account.getId().toString(),
      email: account.getEmail(),
      status: account.getStatus().toString(),
      roles: accountRoles,
      permissions,
      accessToken,
      refreshToken,
    });
  }
}
