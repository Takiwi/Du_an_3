import { IUserFacade } from '@application/ports/IUserFacade.port';
import { Account } from '@domain/entities/account/account.entity';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import { ACCOUNT_EVENT } from '@packages/messaging';
import { ClientProxy } from '@nestjs/microservices';
import { EventMapper } from '@infrastructure/mappers/eventMapper.mapper';

@Injectable()
export class UserProfileService implements IUserFacade {
  constructor(
    @Inject('AUTH_SERVICE')
    private readonly client: ClientProxy,
  ) {}

  createUserProfile(account: Account): Result<void, AppError> {
    const event = EventMapper.toCreatedAccountEvent(
      'auth-service',
      ACCOUNT_EVENT.CREATED,
      account,
    );

    if (event.isErr()) {
      return err(event.error);
    }

    this.client.emit(ACCOUNT_EVENT.CREATED, event.value);
    return ok();
  }

  deleteUserProfile(accountId: string): Result<void, AppError> {
    const event = EventMapper.toDeletedAccountEvent(
      'auth-service',
      ACCOUNT_EVENT.DELETED,
      accountId,
    );

    if (event.isErr()) {
      return err(event.error);
    }

    this.client.emit(ACCOUNT_EVENT.DELETED, event.value);
    return ok();
  }
}
