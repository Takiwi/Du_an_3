import {
  type IOutboxEventRepository,
  OUTBOX_PATTERN_TOKEN,
} from '@domain/repositories/IOutbox.repository';
import { Inject, Injectable } from '@nestjs/common';
import {
  ANIME_EVENT_FACTORY,
  type IAnimeEventFactory,
} from '@application/ports/IAnimeEventFactory.port';
import { err, ok, Result } from 'neverthrow';
import { AppError } from '@packages/pattern';
import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import {
  CATEGORY_REPOSITORY_TOKEN,
  type ICategoryRepository,
} from '@domain/repositories/ICategory.repository';
import { ANIME_SERVICE_EVENT } from '@packages/messaging';
import {
  ANIME_REPOSITORY,
  type IAnimeRepository,
} from '@domain/repositories/IAnime.repository';
import { AnimeId } from '@domain/value-objects/animeId.vo';

@Injectable()
export class HandleUploadPoster {
  constructor(
    @Inject(ANIME_REPOSITORY)
    private readonly animeRepository: IAnimeRepository,
    @Inject(ANIME_EVENT_FACTORY)
    private readonly animeEventFactory: IAnimeEventFactory,
    @Inject(OUTBOX_PATTERN_TOKEN)
    private readonly outboxEventRepository: IOutboxEventRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
    @Inject(CATEGORY_REPOSITORY_TOKEN)
    private readonly categoryRepository: ICategoryRepository,
  ) {}

  async execute(
    animeId: string,
    mediaAssetId: string,
  ): Promise<Result<void, AppError>> {
    // 1. check anime
    const id = AnimeId.create(animeId);
    if (id.isErr()) return err(id.error);

    const anime = await this.animeRepository.findById(id.value);

    if (!anime) {
      return err(
        new AppError('ANIME_NOT_FOUND', `Anime (${animeId}) is not found`),
      );
    }

    // 2. check business rule
    const newAnime = anime.update({
      poster: mediaAssetId,
      isPublished: true,
    });

    if (newAnime.isErr()) return err(newAnime.error);

    // 3 get category name
    const categories = await this.categoryRepository.findManyById(
      anime.getCategories(),
    );

    if (categories.length === 0) {
      return err(
        new AppError('CATEGORY_NOT_FOUND', 'Anime must belong to a genre.'),
      );
    }

    const categoriesName = categories.map((cate) => cate.getTitle());

    // 4. update poster anime and insert outbox
    await this.unitOfWork.runInTransaction(async () => {
      // 4.1 update anime
      await this.animeRepository.updateAnime(newAnime.value);

      // 4.2 create payload
      const payload = this.animeEventFactory.createdAnimeEvent(
        newAnime.value,
        categoriesName,
      );

      if (payload.isErr()) throw payload.error;

      // 4.3 insert outbox
      await this.outboxEventRepository.insertOutbox(
        {
          aggregateId: newAnime.value.getId().toString(),
          aggregateType: 'ANIME',
          eventType: ANIME_SERVICE_EVENT.ANIME_CREATED,
        },
        payload.value,
      );
    });

    return ok();
  }
}
