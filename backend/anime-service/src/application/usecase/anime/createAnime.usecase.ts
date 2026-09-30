import { Inject, Injectable } from '@nestjs/common';
import { CreateAnimeInput } from './anime.contract';
import { Anime } from '@domain/entities/anime/anime.entity';
import { err, ok, Result } from 'neverthrow';
import { AppError } from '@packages/pattern';
import {
  ANIME_REPOSITORY,
  type IAnimeRepository,
} from '@domain/repositories/IAnime.repository';
import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import {
  ANIME_EVENT_TOKEN,
  type IAnimeEvent,
} from '@application/ports/IAnimeEvent.port';
import {
  CATEGORY_REPOSITORY_TOKEN,
  type ICategoryRepository,
} from '@domain/repositories/ICategory.repository';
import { CreateFranchiseUseCase } from '../franchise/createFranchise.usecase';

@Injectable()
export class CreateAnimeUseCase {
  constructor(
    @Inject(ANIME_REPOSITORY)
    private readonly animeRepository: IAnimeRepository,
    @Inject(CATEGORY_REPOSITORY_TOKEN)
    private readonly categoryRepository: ICategoryRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
    @Inject(ANIME_EVENT_TOKEN)
    private readonly animeEvent: IAnimeEvent,
    private readonly createFranchiseUseCase: CreateFranchiseUseCase,
  ) {}

  async execute(dto: CreateAnimeInput): Promise<Result<Anime, AppError>> {
    const rawAnime = Anime.create(dto);

    if (rawAnime.isErr()) {
      return err(rawAnime.error);
    }

    // check if the anime already exists; if not, add the new anime
    const result = await this.unitOfWork.runInTransaction(async () => {
      const anime = rawAnime.value;
      const result = await this.animeRepository.findByUnique(
        anime.getTitle(),
        anime.getReleaseSchedule().getSeason(),
        anime.getAuthor(),
        anime.getStudio(),
      );

      if (result.isErr()) return err(result.error);

      // Use this if it is part of a franchise system.
      if (dto.franchiseName) {
        const result = await this.createFranchiseUseCase.execute({
          anime: [],
          description: dto.franchiseDescription,
          name: dto.franchiseName,
        });

        if (result.isErr()) {
          return err(result.error);
        }
      }

      return await this.animeRepository.insertAnime(
        anime,
        dto.animeDescription,
      );
    });

    if (result.isErr()) return err(result.error);

    // get category name for index in elasticsearch
    const categories = await this.categoryRepository.findManyById(
      rawAnime.value.getCategories(),
    );

    if (categories.length === 0) {
      return err(
        new AppError('CATEGORY_NOT_FOUND', 'Anime must belong to a genre.'),
      );
    }

    const categoriesName = categories.map((cate) => cate.getName());

    this.animeEvent.created(
      rawAnime.value,
      categoriesName,
      dto.animeDescription,
    );

    return ok(rawAnime.value);
  }
}
