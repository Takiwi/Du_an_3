export interface CreateProfileInput {
  id: string;
  email: string;
  username: string;
}

export interface UpdateProfileInput {
  id: string;
  bio?: string | null;
}
