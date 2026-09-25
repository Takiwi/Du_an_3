import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import {
  type IUserProfileRepository,
  USER_PROFILE_REPOSITORY_TOKEN,
} from '@domain/repositories/IUserProfile.repository';
import { UserId } from '@domain/value-objects/userId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

@Injectable()
export class DeleteProfileUseCase {
  constructor(
    @Inject(LOGGER_TOKEN)
    private readonly logger: ILogger,
    @Inject(USER_PROFILE_REPOSITORY_TOKEN)
    private readonly userProfileRepository: IUserProfileRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
  ) {}

  async execute(userId: string): Promise<Result<void, AppError>> {
    // check profile
    const id = UserId.create(userId);

    if (id.isErr()) return err(id.error);

    const user = await this.userProfileRepository.findById(id.value);

    if (!user)
      return err(new AppError('USER_NOT_FOUND', `User ${userId} not found`));

    const result = await this.unitOfWork.runInTransaction(async () => {
      return await this.userProfileRepository.deleteProfile(id.value);
    });

    if (result.isErr()) return err(result.error);

    this.logger.info(`User ${userId} deleted`);

    return ok();
  }
}
