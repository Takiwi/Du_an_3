export interface FranchiseUseCaseInput {
  name: string;
  description: string | null;
  anime: string[];
}

export type FranchiseUseCaseUpdate = Partial<FranchiseUseCaseInput> & {
  id: string;
};
