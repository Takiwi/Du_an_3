import { Franchise } from '@domain/entities/franchise/franchise.entity';
import {
  FRANCHISE_REPOSITORY,
  type IFranchiseRepository,
} from '@domain/repositories/IFranchise.repository';
import { FranchiseId } from '@domain/value-objects/franchiseId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

@Injectable()
export class GetFranchiseUseCase {
  constructor(
    @Inject(FRANCHISE_REPOSITORY)
    private readonly franchiseRepository: IFranchiseRepository,
  ) {}

  async execute(franchiseId: string): Promise<Result<Franchise, AppError>> {
    // check franchise
    const id = FranchiseId.create(franchiseId);

    if (id.isErr()) return err(id.error);

    const franchise = await this.franchiseRepository.findById(id.value);

    if (!franchise) {
      return err(
        new AppError(
          'FRANCHISE_NOT_FOUND',
          `Franchise ${franchiseId} is not found`,
        ),
      );
    }

    return ok(franchise);
  }
}
