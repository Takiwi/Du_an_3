import { Anime } from '@domain/entities/anime/anime.entity';
import {
  ANIME_REPOSITORY,
  IAnimeRepository,
} from '@domain/repositories/IAnime.repository';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import { UpdateAnimeInput } from './anime.contract';
import { AnimeId } from '@domain/value-objects/animeId.vo';
import {
  IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import {
  ANIME_EVENT_TOKEN,
  IAnimeEvent,
} from '@application/ports/IAnimeEvent.port';
import {
  CATEGORY_REPOSITORY_TOKEN,
  ICategoryRepository,
} from '@domain/repositories/ICategory.repository';

@Injectable()
export class UpdateAnimeUseCase {
  constructor(
    @Inject(ANIME_REPOSITORY)
    private readonly animeRepository: IAnimeRepository,
    @Inject(CATEGORY_REPOSITORY_TOKEN)
    private readonly categoryRepository: ICategoryRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
    @Inject(ANIME_EVENT_TOKEN)
    private readonly animeEvent: IAnimeEvent,
  ) {}

  async execute(input: UpdateAnimeInput): Promise<Result<Anime, AppError>> {
    // is anime existed
    const animeId = AnimeId.create(input.id);

    if (animeId.isErr()) return err(animeId.error);

    const anime = await this.animeRepository.findById(animeId.value);

    if (!anime) {
      return err(
        new AppError('ANIME_NOT_FOUND', `Anime ${input.id} is not found`),
      );
    }

    // check business logic
    const updateAnime = anime.update(input);

    if (updateAnime.isErr()) return err(updateAnime.error);

    // update record
    const result = await this.unitOfWork.runInTransaction(async () => {
      return await this.animeRepository.updateAnime(
        updateAnime.value,
        input.description,
      );
    });

    if (result.isErr()) return err(result.error);

    // get category name for index in elasticsearch
    const categories = await this.categoryRepository.findManyById(
      updateAnime.value.getCategories(),
    );

    if (categories.length === 0) {
      return err(
        new AppError('CATEGORY_NOT_FOUND', 'Anime must belong to a genre.'),
      );
    }

    const categoriesName = categories.map((cate) => cate.getName());

    this.animeEvent.updated(
      updateAnime.value,
      categoriesName,
      input.description,
    );

    return ok(anime);
  }
}
