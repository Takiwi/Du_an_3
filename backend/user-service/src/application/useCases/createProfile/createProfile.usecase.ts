import { Inject, Injectable } from '@nestjs/common';
import {
  type IUserProfileRepository,
  USER_PROFILE_REPOSITORY_TOKEN,
} from '@domain/repositories/IUserProfile.repository';
import { UserProfile } from '@domain/entities/userProfile.entity';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import { CreateProfileInput } from './createProfile.contract';
import { Username } from '@domain/value-objects/username.vo';
import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';

@Injectable()
export class CreateProfileUseCase {
  constructor(
    @Inject(USER_PROFILE_REPOSITORY_TOKEN)
    private readonly userProfileRepository: IUserProfileRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
  ) {}

  async execute(
    input: CreateProfileInput,
  ): Promise<Result<UserProfile, AppError>> {
    // check username
    const username = Username.create(input.username);

    if (username.isErr()) return err(username.error);

    const isTaken = await this.userProfileRepository.existsByUsername(
      username.value,
    );

    if (isTaken) {
      return err(
        new AppError(
          'USERNAME_ALREADY_EXISTS',
          `Username ${input.username} already exists`,
        ),
      );
    }

    // create user profile
    const profileResult = UserProfile.create({
      id: input.id,
      username: input.username,
      email: input.email,
      lastUsernameChangedAt: null,
    });

    if (profileResult.isErr()) {
      return err(profileResult.error);
    }

    const result = await this.unitOfWork.runInTransaction(async () => {
      return await this.userProfileRepository.insertProfile(
        profileResult.value,
      );
    });

    if (result.isErr()) return err(result.error);

    return ok(profileResult.value);
  }
}
