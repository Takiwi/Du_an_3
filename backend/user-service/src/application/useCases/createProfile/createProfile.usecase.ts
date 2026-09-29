import { Inject, Injectable } from '@nestjs/common';
import {
  type IUserProfileRepository,
  USER_PROFILE_REPOSITORY_TOKEN,
} from '@domain/repositories/IUserProfile.repository';
import { UserProfile } from '@domain/entities/userProfile.entity';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import { CreateProfileInput } from './createProfile.contract';
import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import {
  GENERATE_USERNAME,
  type IGenerateUsername,
} from '@application/ports/IGenerateUsername.port';

@Injectable()
export class CreateProfileUseCase {
  private static MAX_RETRIES = 5;

  constructor(
    @Inject(USER_PROFILE_REPOSITORY_TOKEN)
    private readonly userProfileRepository: IUserProfileRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
    @Inject(GENERATE_USERNAME)
    private readonly generateUsername: IGenerateUsername,
  ) {}

  async execute(
    input: CreateProfileInput,
  ): Promise<Result<UserProfile, AppError>> {
    for (let i = 0; i < CreateProfileUseCase.MAX_RETRIES; i++) {
      // create default username from email
      const username = this.generateUsername.generate(input.email);

      // create user profile
      const profileResult = UserProfile.defaultProfile({
        username,
        email: input.email,
      });

      const result = await this.unitOfWork.runInTransaction(async () => {
        return await this.userProfileRepository.insertProfile(profileResult);
      });

      if (result.isErr()) return err(result.error);

      return ok(profileResult);
    }

    return err(
      new AppError(
        'CREATE_USER_PROFILE_FAIL',
        `Unable to create a default username due to too many attempts`,
      ),
    );
  }
}
