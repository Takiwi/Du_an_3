import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import { Franchise } from '@domain/entities/franchise/franchise.entity';
import {
  FRANCHISE_REPOSITORY,
  type IFranchiseRepository,
} from '@domain/repositories/IFranchise.repository';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import { FranchiseUseCaseUpdate } from './franchise.contract';
import { FranchiseId } from '@domain/value-objects/franchiseId.vo';
import {
  ANIME_REPOSITORY,
  type IAnimeRepository,
} from '@domain/repositories/IAnime.repository';

@Injectable()
export class UpdateFranchiseUseCase {
  constructor(
    @Inject(FRANCHISE_REPOSITORY)
    private readonly franchiseRepository: IFranchiseRepository,
    @Inject(ANIME_REPOSITORY)
    private readonly animeRepository: IAnimeRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
  ) {}

  async execute(
    franchiseId: string,
    input: FranchiseUseCaseUpdate,
  ): Promise<Result<Franchise, AppError>> {
    const id = FranchiseId.create(franchiseId);

    if (id.isErr()) return err(id.error);

    // check franchise is existed?
    const franchise = await this.franchiseRepository.findById(id.value);

    if (!franchise) {
      return err(
        new AppError(
          'FRANCHISE_NOT_FOUND',
          `Franchise ${franchiseId} is not found`,
        ),
      );
    }

    // update franchise
    const { description, ...updateInput } = input;
    const animeUpdate = franchise.update(updateInput);

    if (animeUpdate.isErr()) return err(animeUpdate.error);

    // check anime is existed
    const animeIds = await this.animeRepository.findManyById(
      animeUpdate.value.getAnime(),
    );

    if (animeIds.length === 0) {
      return err(
        new AppError('INVALID_ANIME_ID_LIST', '"Anime" not found by ID.'),
      );
    }

    const ids = animeIds.map((anime) => anime.getId().toString());

    const hasCommon = animeUpdate.value
      .getAnime()
      .some((id) => ids.includes(id.toString()));

    if (!hasCommon) {
      return err(
        new AppError('INVALID_ANIME_ID_LIST', `"Anime" not found by ID.`),
      );
    }

    // update
    await this.unitOfWork.runInTransaction(async () => {
      await this.franchiseRepository.updateFranchise(
        animeUpdate.value,
        description,
      );
    });

    return ok(animeUpdate.value);
  }
}
