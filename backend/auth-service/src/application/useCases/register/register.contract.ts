import { CreateAccountInput } from '@application/sagas/account/account.contract';
import { Account } from '@domain/entities/account/account.entity';

export type RegisterInputUseCase = Omit<CreateAccountInput, 'username'>;

export interface RegisterOutputUseCase {
  account: Account;
  roles: string[];
  permissions: string[];
}
