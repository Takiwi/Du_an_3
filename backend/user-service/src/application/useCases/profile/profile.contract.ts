export interface CreateProfileInput {
  id: string;
  email: string;
  username: string;
}

export interface UpdateProfileInput {
  id: string;
  username?: string;
  bio?: string | null;
}
