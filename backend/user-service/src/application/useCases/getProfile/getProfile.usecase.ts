import { Inject, Injectable } from '@nestjs/common';
import {
  type IUserProfileRepository,
  USER_PROFILE_REPOSITORY_TOKEN,
} from '@domain/repositories/IUserProfile.repository';
import { AppError } from '@packages/pattern';
import { UserProfile } from '@domain/entities/userProfile.entity';
import { UserId } from '@domain/value-objects/userId.vo';
import { ok, err, Result } from 'neverthrow';

@Injectable()
export class GetProfileUseCase {
  constructor(
    @Inject(USER_PROFILE_REPOSITORY_TOKEN)
    private readonly userProfileRepository: IUserProfileRepository,
  ) {}

  async execute(userId: string): Promise<Result<UserProfile, AppError>> {
    const id = UserId.reconstitute(userId);

    const profile = await this.userProfileRepository.findById(id);

    if (!profile) {
      return err(
        new AppError('USER_NOT_FOUND', `User Id: ${id.toString()} not found`),
      );
    }

    return ok(profile);
  }
}
