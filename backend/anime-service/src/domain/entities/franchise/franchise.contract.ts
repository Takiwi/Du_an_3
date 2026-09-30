export interface BaseFranchise {
  id: string;
  name: string;
  anime: string[];
}

export interface PureFranchise extends BaseFranchise {
  id: string;
}

export type CreateWithoutId = Omit<BaseFranchise, 'id'>;

export type UpdateFranchiseProps = Partial<CreateWithoutId>;
