import { Inject, Injectable } from '@nestjs/common';
import {
  type IUserProfileRepository,
  USER_PROFILE_REPOSITORY,
} from '@domain/repositories/IUserProfile.repository';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import { UserId } from '@domain/value-objects/userId.vo';
import { UserProfile } from '@domain/entities/userProfile/userProfile.entity';
import { UpdateProfileInput } from './profile.contract';

@Injectable()
export class UpdateProfileUseCase {
  constructor(
    @Inject(USER_PROFILE_REPOSITORY)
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

    const isUsernameChanging =
      Boolean(input.username) &&
      input.username !== profile.getUsername().toString();

    // check input
    const userUpdate = profile.update(input);

    if (userUpdate.isErr()) return err(userUpdate.error);

    if (isUsernameChanging) {
      const exists = await this.userProfileRepository.existsByUsername(
        userUpdate.value.getUsername(),
      );
      if (exists) {
        return err(
          new AppError(
            'USERNAME_ALREADY_EXISTS',
            `Username ${input.username} already exists`,
          ),
        );
      }
    }

    const updatedProfile = await this.unitOfWork.runInTransaction(() =>
      this.userProfileRepository.updateUserProfile(userUpdate.value),
    );

    return ok(updatedProfile);
  }
}
