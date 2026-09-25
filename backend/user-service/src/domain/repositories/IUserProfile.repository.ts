import { Username } from '@domain/value-objects/username.vo';
import { UserProfile } from '../entities/userProfile.entity';
import { UserId } from '../value-objects/userId.vo';
import { AppError } from '@packages/pattern';
import { Result } from 'neverthrow';

export const USER_PROFILE_REPOSITORY_TOKEN = 'IUserProfileRepository';

export interface IUserProfileRepository {
  findById(id: UserId): Promise<UserProfile | null>;
  findByUsername(username: Username): Promise<UserProfile | null>;
  findByEmail(email: string): Promise<UserProfile | null>;
  existsByUsername(username: Username): Promise<boolean>;
  updateUsernameById(
    userProfile: UserProfile,
  ): Promise<Result<UserProfile, AppError>>;
  insertProfile(profile: UserProfile): Promise<Result<void, AppError>>;

  deleteProfile(userId: UserId): Promise<Result<void, AppError>>;
}
