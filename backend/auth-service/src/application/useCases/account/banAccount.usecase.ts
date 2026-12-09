import {
  BLACKLIST_TOKEN,
  type IBlacklist,
} from '@application/ports/IBlackList.port';
import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import {
  ACCOUNT_REPOSITORY_TOKEN,
  type IAccountRepository,
} from '@domain/repositories/IAccount.repository';
import {
  type IRefreshTokenRepository,
  RT_REPOSITORY_TOKEN,
} from '@domain/repositories/IRefreshToken.repository';
import { AccountId } from '@domain/value-objects/accountId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

@Injectable()
export class BanAccountUseCase {
  constructor(
    @Inject(ACCOUNT_REPOSITORY_TOKEN)
    private readonly accountRepository: IAccountRepository,
    @Inject(BLACKLIST_TOKEN) private readonly blacklist: IBlacklist,
    @Inject(RT_REPOSITORY_TOKEN)
    private readonly refreshTokenRepository: IRefreshTokenRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
  ) {}

  async execute(accountId: string): Promise<Result<void, AppError>> {
    // 1. check account
    const accountIdResult = AccountId.create(accountId);
    if (accountIdResult.isErr()) return err(accountIdResult.error);

    const account = await this.accountRepository.findById(
      accountIdResult.value,
    );

    if (!account) {
      return err(
        new AppError('ACCOUNT_NOT_FOUND', `Account (${accountId}) not found`),
      );
    }

    // 2. update account
    const newAccount = account.update({ status: 'LOCKED' });
    if (newAccount.isErr()) return err(newAccount.error);

    await this.unitOfWork.runInTransaction(async () => {
      // 3. ban account
      await this.accountRepository.updateAccount(newAccount.value);

      // 4. revoke refresh token
      await this.refreshTokenRepository.revokeAllForUser(
        newAccount.value.getId(),
      );
    });

    // 5. set ban account into redis
    await this.blacklist.insertBanAccount(newAccount.value.getId().toString());

    return ok();
  }
}
