import { Inject, Injectable } from '@nestjs/common';
import {
  type IUserProfileRepository,
  USER_PROFILE_REPOSITORY_TOKEN,
} from '@domain/repositories/IUserProfile.repository';
import { UserProfile } from '@domain/entities/userProfile.entity';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import { UpdateProfileInput } from './updateProfile.contract';
import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import { UserId } from '@domain/value-objects/userId.vo';

@Injectable()
export class UpdateProfileUseCase {
  constructor(
    @Inject(USER_PROFILE_REPOSITORY_TOKEN)
    private readonly userProfileRepository: IUserProfileRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
  ) {}

  async execute(
    input: UpdateProfileInput,
  ): Promise<Result<UserProfile, AppError>> {
    const userId = UserId.create(input.id);

    if (userId.isErr()) return err(userId.error);

    // check user profile
    const profile = await this.userProfileRepository.findById(userId.value);

    if (!profile)
      return err(
        new AppError('USER_NOT_FOUND', `User ${input.id} is not found`),
      );

    // check input
    const userUpdate = profile.update(input);

    if (userUpdate.isErr()) return err(userUpdate.error);

    const updatedProfile = await this.unitOfWork.runInTransaction(async () => {
      return await this.userProfileRepository.updateUsernameById(
        userUpdate.value,
      );
    });

    if (updatedProfile.isErr()) return err(updatedProfile.error);

    return ok(updatedProfile.value);
  }
}
