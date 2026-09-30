export interface BaseFranchise {
  id: string;
  name: string;
  anime: string[];
}

export interface PureFranchise extends BaseFranchise {
  id: string;
}

export type CreateWithoutAnime = Omit<BaseFranchise, 'id'>;
