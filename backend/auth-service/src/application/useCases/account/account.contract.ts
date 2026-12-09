export interface UpdateAccountInput {
  status?: 'LOCKED' | 'EMAIL_UNVERIFIED' | 'VERIFIED';
  username?: string;
  password?: string;
  role?: 'ADMIN' | 'USER';
}

export interface GetAccountListInput {
  page?: number;
  limit?: number;
  status?: 'LOCKED' | 'EMAIL_UNVERIFIED' | 'VERIFIED';
  sort?: 'newest' | 'oldest';
}
