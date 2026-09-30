import { Franchise } from '@domain/entities/franchise/franchise.entity';
import {
  FRANCHISE_REPOSITORY,
  type IFranchiseRepository,
} from '@domain/repositories/IFranchise.repository';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import { FranchiseUseCaseInput } from './franchise.contract';
import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';

@Injectable()
export class CreateFranchiseUseCase {
  constructor(
    @Inject(FRANCHISE_REPOSITORY)
    private readonly franchiseRepo: IFranchiseRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
  ) {}

  async execute(
    input: FranchiseUseCaseInput,
  ): Promise<Result<Franchise, AppError>> {
    // check franchise name
    const isExisted = await this.franchiseRepo.isExistedByName(input.name);

    if (isExisted) {
      return err(
        new AppError(
          'FRANCHISE_ALREADY_EXISTED',
          `Franchise ${input.name} is already exists`,
        ),
      );
    }

    const franchise = Franchise.createWithoutId({
      name: input.name,
      anime: input.anime ?? [],
    });

    if (franchise.isErr()) {
      return err(franchise.error);
    }

    const result = await this.unitOfWork.runInTransaction(async () => {
      return await this.franchiseRepo.insertFranchise(
        franchise.value,
        input.description,
      );
    });

    if (result.isErr()) return err(result.error);

    return ok(franchise.value);
  }
}
