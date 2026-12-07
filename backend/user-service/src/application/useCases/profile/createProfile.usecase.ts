import { Inject, Injectable } from '@nestjs/common';
import {
  type IUserProfileRepository,
  USER_PROFILE_REPOSITORY,
} from '@domain/repositories/IUserProfile.repository';
import { AppError } from '@packages/pattern';
import { ok, Result } from 'neverthrow';
import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import { UserProfile } from '@domain/entities/userProfile/userProfile.entity';
import { CreateProfileInput } from './profile.contract';

@Injectable()
export class CreateProfileUseCase {
  constructor(
    @Inject(USER_PROFILE_REPOSITORY)
    private readonly userProfileRepository: IUserProfileRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
  ) {}

  async execute(
    input: CreateProfileInput,
  ): Promise<Result<UserProfile, AppError>> {
    // create user profile from account event data (idempotent for at-least-once delivery)
    const profileResult = UserProfile.defaultProfile({
      id: input.id,
      username: input.username,
      email: input.email,
    });

    const existingProfile = await this.userProfileRepository.findById(
      profileResult.getId(),
    );
    if (existingProfile) {
      return ok(existingProfile);
    }

    await this.unitOfWork.runInTransaction(() =>
      this.userProfileRepository.insertProfile(profileResult),
    );

    return ok(profileResult);
  }
}
