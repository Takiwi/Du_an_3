import { Inject, Injectable } from '@nestjs/common';
import { CreateAnimeUseCase } from './createAnime.usecase';
import { CreateFranchiseUseCase } from '../franchise/createFranchise.usecase';
import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import { err, ok, Result } from 'neverthrow';
import { Anime } from '@domain/entities/anime/anime.entity';
import { AppError } from '@packages/pattern';
import { AnimeWithFranchiseInput } from './anime.contract';
import { UpdateFranchiseUseCase } from '../franchise/updateFranchise.usecase';
import {
  FRANCHISE_REPOSITORY,
  type IFranchiseRepository,
} from '@domain/repositories/IFranchise.repository';
import {
  CATEGORY_REPOSITORY_TOKEN,
  type ICategoryRepository,
} from '@domain/repositories/ICategory.repository';
import {
  ANIME_EVENT_TOKEN,
  type IAnimeEvent,
} from '@application/ports/IAnimeEvent.port';

@Injectable()
export class CreateAnimeWithFranchiseUseCase {
  constructor(
    private readonly createAnimeUseCase: CreateAnimeUseCase,
    private readonly createFranchiseUseCase: CreateFranchiseUseCase,
    private readonly updateFranchiseUseCase: UpdateFranchiseUseCase,
    @Inject(FRANCHISE_REPOSITORY)
    private readonly franchiseRepository: IFranchiseRepository,
    @Inject(CATEGORY_REPOSITORY_TOKEN)
    private readonly categoryRepository: ICategoryRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
    @Inject(ANIME_EVENT_TOKEN)
    private readonly animeEvent: IAnimeEvent,
  ) {}

  async execute(
    input: AnimeWithFranchiseInput,
  ): Promise<Result<Anime, AppError>> {
    const result = await this.unitOfWork.runInTransaction(async () => {
      // create anime
      const anime = await this.createAnimeUseCase.execute(input);

      if (anime.isErr()) return err(anime.error);

      // have franchise
      if (input.franchiseName) {
        // is franchise is exited
        const franchise = await this.franchiseRepository.findByName(
          input.franchiseName,
        );

        if (franchise.isErr()) return err(franchise.error);

        if (franchise.value !== null) {
          const updatedFranchise = await this.updateFranchiseUseCase.execute({
            id: franchise.value.getId().toString(),
            anime: [anime.value.getId().toString()],
          });

          if (updatedFranchise.isErr()) return err(updatedFranchise.error);

          return anime;
        }

        const createdFranchise = await this.createFranchiseUseCase.execute({
          name: input.franchiseName,
          description: input.franchiseDescription,
          anime: [anime.value.getId().toString()],
        });

        if (createdFranchise.isErr()) return err(createdFranchise.error);
      }

      return anime;
    });

    if (result.isErr()) return err(result.error);

    // get category name for index in elasticsearch
    const categories = await this.categoryRepository.findManyById(
      result.value.getCategories(),
    );

    if (categories.length === 0) {
      return err(
        new AppError('CATEGORY_NOT_FOUND', 'Anime must belong to a genre.'),
      );
    }

    const categoriesName = categories.map((cate) => cate.getName());

    this.animeEvent.created(result.value, categoriesName, input.description);

    return ok(result.value);
  }
}
