import {
  type IUserProfileRepository,
  USER_PROFILE_REPOSITORY,
} from '@domain/repositories/IUserProfile.repository';
import { UserId } from '@domain/value-objects/userId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

@Injectable()
export class UpdateAvatarUseCase {
  constructor(
    @Inject(USER_PROFILE_REPOSITORY)
    private readonly userProfileRepository: IUserProfileRepository,
  ) {}

  async execute(
    userId: string,
    mediaAssetId: string,
  ): Promise<Result<void, AppError>> {
    // 1. check userId
    const userIdResult = UserId.create(userId);
    if (userIdResult.isErr()) return err(userIdResult.error);

    const user = await this.userProfileRepository.findById(userIdResult.value);

    if (!user) {
      return err(new AppError('USER_NOT_FOUND', `User ${userId} is not found`));
    }

    // 2. update user profile
    const newUser = user.update({ avatar: mediaAssetId });

    if (newUser.isErr()) return err(newUser.error);

    // 3. update
    await this.userProfileRepository.updateUserProfile(newUser.value);

    return ok();
  }
}
