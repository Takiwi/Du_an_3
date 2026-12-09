export interface BaseUserProfile {
  id?: string;
  username: string;
  email: string;
  lastUsernameChangedAt: Date | null;
  avatar: string | null;
  bio: string | null;
}

export interface PureUserProfile extends BaseUserProfile {
  id: string;
}

export type UpdateUserProfile = Partial<
  Omit<BaseUserProfile, 'email' | 'lastUsernameChangedAt' | 'id'>
>;

export interface DefaultUserProfile {
  id: string;
  email: string;
  username: string;
}
