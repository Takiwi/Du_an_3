import { Account } from '@domain/entities/account/account.entity';
import {
  createdAccountEvent,
  ACCOUNT_EVENT_SCHEMA_VERSION,
  CreatedAccountEvent,
  deletedAccountEvent,
  DeletedAccountEvent,
} from '@packages/messaging';
import { AppError } from '@packages/pattern';
import { randomUUID } from 'crypto';
import { err, ok, Result } from 'neverthrow';

export class EventMapper {
  static toDeletedAccountEvent(
    source: string,
    event: string,
    accountId: string,
  ): Result<DeletedAccountEvent, AppError> {
    const envelope = this.enveloper(source, event);

    const eventData = deletedAccountEvent.safeParse({
      data: {
        id: accountId,
      },
      ...envelope,
    });

    if (eventData.error)
      return err(new AppError('CONVERT_FAIL', eventData.error.message));

    return ok(eventData.data);
  }

  static toCreatedAccountEvent(
    source: string,
    event: string,
    account: Account,
  ): Result<CreatedAccountEvent, AppError> {
    const envelope = this.enveloper(source, event);

    const eventData = createdAccountEvent.safeParse({
      data: {
        id: account.getId().toString(),
        email: account.getEmail(),
      },
      ...envelope,
    });

    if (eventData.error)
      return err(new AppError('CONVERT_FAIL', eventData.error.message));

    return ok(eventData.data);
  }

  private static enveloper(source: string, event: string) {
    const eventId = randomUUID();

    return {
      eventId,
      version: ACCOUNT_EVENT_SCHEMA_VERSION,
      event,
      source,
      occurredAt: new Date().toLocaleDateString(),
    };
  }
}
