export interface LoginInput {
  email: string;
  password: string;
}

export interface LoginOutput {
  accountId: string;
  email: string;
  status: string;
  roles: string[];
  permissions: string[];
  accessToken: string;
  refreshToken: string;
}
