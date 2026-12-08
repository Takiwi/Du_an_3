export interface UpdateAccountInput {
  status?: 'LOCKED' | 'EMAIL_UNVERIFIED' | 'VERIFIED';
  username?: string;
  password?: string;
  role?: 'ADMIN' | 'USER';
}
