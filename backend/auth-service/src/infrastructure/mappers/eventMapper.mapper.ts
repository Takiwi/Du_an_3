import { IEventFactory } from '@application/ports/IEventFactory.port';
import { Account } from '@domain/entities/account/account.entity';
import {
  createdAccountEvent,
  AUTH_SERVICE_EVENT_VERSION,
  CreatedAccountEvent,
  deletedAccountEvent,
  DeletedAccountEvent,
  AUTH_SERVICE_EVENT,
} from '@packages/messaging';
import { AppError } from '@packages/pattern';
import { randomUUID } from 'crypto';
import { err, ok, Result } from 'neverthrow';

export class EventMapper implements IEventFactory {
  deletedAccountEvent(
    accountId: string,
  ): Result<DeletedAccountEvent, AppError> {
    const envelope = this.enveloper(AUTH_SERVICE_EVENT.ACCOUNT_DELETED);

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

  createdAccountEvent(account: Account): Result<CreatedAccountEvent, AppError> {
    const envelope = this.enveloper(AUTH_SERVICE_EVENT.ACCOUNT_CREATED);

    const eventData = createdAccountEvent.safeParse({
      data: {
        id: account.getId().toString(),
        email: account.getEmail(),
        username: account.getUsername().toString(),
      },
      ...envelope,
    });

    if (eventData.error)
      return err(new AppError('CONVERT_FAIL', eventData.error.message));

    return ok(eventData.data);
  }

  private enveloper(event: string) {
    const eventId = randomUUID();

    return {
      eventId,
      version: AUTH_SERVICE_EVENT_VERSION,
      event,
      source: 'Auth-service',
      occurredAt: new Date().toISOString(),
    };
  }
}
