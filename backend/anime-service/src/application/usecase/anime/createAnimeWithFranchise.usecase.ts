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
  OUTBOX_PATTERN_TOKEN,
  type IOutboxEventRepository,
} from '@domain/repositories/IOutbox.repository';
import {
  ANIME_EVENT_FACTORY,
  type IAnimeEventFactory,
} from '@application/ports/IAnimeEventFactory.port';
import { ANIME_SERVICE_EVENT } from '@packages/messaging';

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
    @Inject(OUTBOX_PATTERN_TOKEN)
    private readonly outboxEventRepository: IOutboxEventRepository,
    @Inject(ANIME_EVENT_FACTORY)
    private readonly animeEventFactory: IAnimeEventFactory,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
  ) {}

  async execute(
    input: AnimeWithFranchiseInput,
  ): Promise<Result<Anime, AppError>> {
    const result = await this.unitOfWork.runInTransaction(async () => {
      // 1. create anime
      const anime = await this.createAnimeUseCase.execute(input);

      if (anime.isErr()) return err(anime.error);

      // 2. have franchise
      if (input.franchiseName) {
        // is franchise is exited
        const franchise = await this.franchiseRepository.findByName(
          input.franchiseName,
        );

        if (franchise !== null) {
          const updatedFranchise = await this.updateFranchiseUseCase.execute(
            franchise.getId().toString(),
            {
              anime: [anime.value.getId().toString()],
            },
          );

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

    // 3. get category name for index in elasticsearch
    const categories = await this.categoryRepository.findManyById(
      result.value.getCategories(),
    );

    if (categories.length === 0) {
      return err(
        new AppError('CATEGORY_NOT_FOUND', 'Anime must belong to a genre.'),
      );
    }

    const categoriesName = categories.map((cate) => cate.getTitle());

    if (result.value.getIsPublic()) {
      const payload = this.animeEventFactory.createdAnimeEvent(
        result.value,
        categoriesName,
      );

      if (payload.isErr()) return err(payload.error);

      await this.outboxEventRepository.insertOutbox(
        {
          eventType: ANIME_SERVICE_EVENT.ANIME_CREATED,
          aggregateType: 'ANIME',
          aggregateId: result.value.getId().toString(),
        },
        payload.value,
      );
    }

    return ok(result.value);
  }
}
