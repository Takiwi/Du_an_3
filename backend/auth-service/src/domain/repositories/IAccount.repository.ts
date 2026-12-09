import { Account } from '../entities/account/account.entity';
import { AccountId } from '../value-objects/accountId.vo';
import { AccountStatus } from '../value-objects/accountStatus.vo';
import { Password } from '../value-objects/password.vo';

export const ACCOUNT_REPOSITORY_TOKEN = 'IAccountRepository';

export interface GetAccounts {
  items: Account[];
  total: number;
}

export interface IAccountRepository {
  findById(id: AccountId): Promise<Account | null>;
  findByEmail(email: string): Promise<Account | null>;
  findByUsername(username: string): Promise<Account | null>;
  findByEmailOrUsername(identifier: string): Promise<Account | null>;
  existsByEmail(email: string): Promise<boolean>;
  existsByUsername(username: string): Promise<boolean>;
  updateStatusById(id: AccountId, status: AccountStatus): Promise<void>;
  updatePasswordById(id: AccountId, password: Password): Promise<void>;
  insertAccount(account: Account): Promise<Account>;
  deleteAccount(accountId: AccountId): Promise<void>;

  updateAccount(account: Account): Promise<void>;

  getBanAccountList(
    page: number,
    limit: number,
    status: 'LOCKED' | 'EMAIL_UNVERIFIED' | 'VERIFIED',
    sort: 'newest' | 'oldest',
  ): Promise<GetAccounts>;
}
