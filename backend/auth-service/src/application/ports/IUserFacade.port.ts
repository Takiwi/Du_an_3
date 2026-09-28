import { Account } from '@domain/entities/account/account.entity';
import { AppError } from '@packages/pattern';
import { Result } from 'neverthrow';

export const USER_FACADE_TOKEN = 'IUserFacade';

export interface IUserFacade {
  createUserProfile(account: Account): Result<void, AppError>;
  deleteUserProfile(userId: string): Result<void, AppError>;
}
