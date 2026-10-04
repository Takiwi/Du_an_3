import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import {
  FRANCHISE_REPOSITORY,
  type IFranchiseRepository,
} from '@domain/repositories/IFranchise.repository';
import { FranchiseId } from '@domain/value-objects/franchiseId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

@Injectable()
export class DeleteFranchiseUseCase {
  constructor(
    @Inject(FRANCHISE_REPOSITORY)
    private readonly franchiseRepository: IFranchiseRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
  ) {}

  async execute(franchiseId: string): Promise<Result<void, AppError>> {
    // check id
    const id = FranchiseId.create(franchiseId);

    if (id.isErr()) return err(id.error);

    // check franchise
    const franchise = await this.franchiseRepository.findById(id.value);

    if (franchise.isErr()) {
      return err(franchise.error);
    } else if (!franchise.value) {
      return err(
        new AppError(
          'FRANCHISE_NOT_FOUND',
          `Franchise ${franchiseId} is not found`,
        ),
      );
    }

    // delete franchise
    const result = await this.unitOfWork.runInTransaction(async () => {
      return await this.franchiseRepository.deleteFranchise(id.value);
    });

    if (result.isErr()) return err(result.error);

    return ok();
  }
}
