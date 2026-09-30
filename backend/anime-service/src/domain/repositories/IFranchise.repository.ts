import { Franchise } from '@domain/entities/franchise/franchise.entity';
import { AppError } from '@packages/pattern';
import { Result } from 'neverthrow';

export const FRANCHISE_REPOSITORY = 'IFranchiseRepository';

export interface IFranchiseRepository {
  isExistedByName(name: string): Promise<boolean>;

  insertFranchise(
    franchise: Franchise,
    description: string | null,
  ): Promise<Result<void, AppError>>;
}
