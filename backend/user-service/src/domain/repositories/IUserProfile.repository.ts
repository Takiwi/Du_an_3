import { Username } from '@domain/value-objects/username.vo';
import { UserId } from '../value-objects/userId.vo';
import { UserProfile } from '@domain/entities/userProfile/userProfile.entity';

export const USER_PROFILE_REPOSITORY = 'IUserProfileRepository';

export interface UserProfileSummary {
  id: string;
  displayName: string;
  username: string;
  avatar: string | null;
  updateAt: Date | null;
}

export interface IUserProfileRepository {
  findById(id: UserId): Promise<UserProfile | null>;
  findManyByIds(ids: string[]): Promise<UserProfileSummary[]>;
  findByUsername(username: Username): Promise<UserProfile | null>;
  findByEmail(email: string): Promise<UserProfile | null>;
  existsByUsername(username: Username): Promise<boolean>;

  insertAvatar(userId: UserId, avatar: string): Promise<void>;
  updateUsernameById(userProfile: UserProfile): Promise<UserProfile>;
  insertProfile(profile: UserProfile): Promise<void>;

  deleteProfile(userId: UserId): Promise<void>;
}
