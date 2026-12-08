import {
  ACCOUNT_REPOSITORY_TOKEN,
  type IAccountRepository,
} from '@domain/repositories/IAccount.repository';
import { Inject, Injectable } from '@nestjs/common';
import { UpdateAccountInput } from './account.contract';
import { err, ok, Result } from 'neverthrow';
import { Account } from '@domain/entities/account/account.entity';
import { AppError } from '@packages/pattern';
import { AccountId } from '@domain/value-objects/accountId.vo';

@Injectable()
export class UpdateAccountUseCase {
  constructor(
    @Inject(ACCOUNT_REPOSITORY_TOKEN)
    private readonly accountRepository: IAccountRepository,
  ) {}

  async execute(
    accountId: string,
    input: UpdateAccountInput,
  ): Promise<Result<Account, AppError>> {
    // 1. check account id
    const id = AccountId.create(accountId);
    if (id.isErr()) return err(id.error);

    // 2. check account in database
    const account = await this.accountRepository.findById(id.value);

    if (!account) {
      return err(
        new AppError('ACCOUNT_NOT_FOUND', `Account (${accountId}) not found`),
      );
    }

    // 3. check username
    if (input.username) {
      const username = await this.accountRepository.existsByUsername(
        input.username,
      );

      if (username) {
        return err(
          new AppError(
            'USERNAME_ALREADY_EXISTS',
            `Username ${input.username} is already taken`,
          ),
        );
      }
    }

    // 4. check input
    const newAccount = account.update(input);

    if (newAccount.isErr()) return err(newAccount.error);

    // 5. update account
    await this.accountRepository.updateAccount(newAccount.value);

    return ok(newAccount.value);
  }
}
