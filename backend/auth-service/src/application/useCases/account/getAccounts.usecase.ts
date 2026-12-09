import {
  ACCOUNT_REPOSITORY_TOKEN,
  type IAccountRepository,
} from '@domain/repositories/IAccount.repository';
import { Inject, Injectable } from '@nestjs/common';
import { GetAccountListInput } from './account.contract';
import { GetListOutput } from '@packages/api-docs';
import { Account } from '@domain/entities/account/account.entity';

@Injectable()
export class GetAccountUseCase {
  constructor(
    @Inject(ACCOUNT_REPOSITORY_TOKEN)
    private readonly accountRepository: IAccountRepository,
  ) {}

  async execute(input: GetAccountListInput): Promise<GetListOutput<Account>> {
    // 1. create default value
    const defaultLimit = Math.min(100, Math.max(1, input.limit ?? 10));
    const defaultPage = Math.max(1, input.page ?? 1);
    const defaultSort = input.sort ?? 'newest';
    const defaultStatus = input.status ?? 'LOCKED';

    // 2. get ban account list
    const accountList = await this.accountRepository.getBanAccountList(
      defaultPage,
      defaultLimit,
      defaultStatus,
      defaultSort,
    );

    return {
      items: accountList.items,
      pagination: {
        limit: defaultLimit,
        page: defaultPage,
        total: accountList.total,
        totalPages: Math.ceil(accountList.total / defaultLimit),
      },
    };
  }
}
