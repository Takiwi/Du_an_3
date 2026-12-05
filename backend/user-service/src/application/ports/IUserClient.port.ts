export const USER_CLIENT = 'IUserClient';

export interface UserSnapshot {
  id: string;
  displayName: string;
  username: string;
  avatar: string | null;
  updateAt: Date | null;
}

export interface IUserClient {
  findManyByIds(userId: string[]): Promise<UserSnapshot[]>;
}
