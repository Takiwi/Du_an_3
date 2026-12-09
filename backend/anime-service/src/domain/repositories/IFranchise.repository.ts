import { Franchise } from '@domain/entities/franchise/franchise.entity';
import { FranchiseId } from '@domain/value-objects/franchiseId.vo';

export const FRANCHISE_REPOSITORY = 'IFranchiseRepository';

export type FranchiseListOutput = {
  items: Franchise[];
  total: number;
};

export interface IFranchiseRepository {
  findById(id: FranchiseId): Promise<Franchise | null>;
  findByName(name: string): Promise<Franchise | null>;

  isExistedByName(name: string): Promise<boolean>;

  insertFranchise(
    franchise: Franchise,
    description: string | null,
  ): Promise<void>;

  updateFranchise(
    franchise: Franchise,
    description: string | null | undefined,
  ): Promise<void>;

  deleteFranchise(franchiseId: FranchiseId): Promise<void>;

  getFranchise(
    page: number,
    limit: number,
    sort: 'newest' | 'oldest',
  ): Promise<FranchiseListOutput>;
}
