export interface FranchiseUseCaseInput {
  name: string;
  description: string | null;
  anime: string[];
}

export type FranchiseUseCaseUpdate = Partial<FranchiseUseCaseInput>;

export interface GetFranchiseListInput {
  page?: number;
  limit?: number;
  sort?: 'newest' | 'oldest';
}
