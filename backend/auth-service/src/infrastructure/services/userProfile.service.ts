import { IUserFacade } from '@application/ports/IUserFacade.port';
import { Account } from '@domain/entities/account/account.entity';
import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import { createdAccountEvent, deletedAccountEvent } from '@packages/contracts';

@Injectable()
export class UserProfileService implements IUserFacade {
  constructor(
    @Inject('RABBITMQ_CLIENT') private readonly userProfile: ClientProxy,
  ) {}

  createUserProfile(account: Account): Result<void, AppError> {
    const event = createdAccountEvent.safeParse(account);

    if (event.error) {
      return err(new AppError('CONVERT_FAIL', event.error.message));
    }

    this.userProfile.emit(event.data.event, event.data);
    return ok();
  }

  deleteUserProfile(userId: string): Result<void, AppError> {
    const event = deletedAccountEvent.safeParse(userId);

    if (event.error) {
      return err(new AppError('CONVERT_FAIL', event.error.message));
    }

    this.userProfile.emit(event.data.event, event.data);
    return ok();
  }
}
