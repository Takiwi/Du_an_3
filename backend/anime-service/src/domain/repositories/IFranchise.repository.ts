import { Franchise } from '@domain/entities/franchise/franchise.entity';
import { FranchiseId } from '@domain/value-objects/franchiseId.vo';
import { AppError } from '@packages/pattern';
import { Result } from 'neverthrow';

export const FRANCHISE_REPOSITORY = 'IFranchiseRepository';

export interface IFranchiseRepository {
  findById(id: FranchiseId): Promise<Result<Franchise | null, AppError>>;
  findByName(name: string): Promise<Result<Franchise | null, AppError>>;

  isExistedByName(name: string): Promise<boolean>;

  insertFranchise(
    franchise: Franchise,
    description: string | null,
  ): Promise<Result<void, AppError>>;

  updateFranchise(
    franchise: Franchise,
    description: string | null | undefined,
  ): Promise<Result<void, AppError>>;

  deleteFranchise(franchiseId: FranchiseId): Promise<Result<void, AppError>>;
}
