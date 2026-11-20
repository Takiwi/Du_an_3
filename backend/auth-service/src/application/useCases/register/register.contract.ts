import { Account } from '@domain/entities/account/account.entity';

export interface RegisterInputUseCase {
  email: string;
  username: string;
  password: string;
}

export interface RegisterOutputUseCase {
  account: Account;
  roles: string[];
  permissions: string[];
}
