import { Account } from '@domain/entities/account/account.entity';
import { AppError } from '@packages/pattern';
import { Result } from 'neverthrow';

export const EVENT_FACTORY = 'IEventFactory';

export interface IEventFactory {
  deletedAccountEvent(accountId: string): Result<unknown, AppError>;
  createdAccountEvent(account: Account): Result<unknown, AppError>;
}
