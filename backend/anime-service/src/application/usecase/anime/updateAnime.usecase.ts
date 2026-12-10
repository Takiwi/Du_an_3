import {
  ANIME_REPOSITORY,
  type IAnimeRepository,
} from '@domain/repositories/IAnime.repository';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import { UpdateAnimeInput } from './anime.contract';
import { AnimeId } from '@domain/value-objects/animeId.vo';
import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import {
  CATEGORY_REPOSITORY_TOKEN,
  type ICategoryRepository,
} from '@domain/repositories/ICategory.repository';
import { Anime } from '@domain/entities/anime/anime.entity';
import {
  EPISODE_REPOSITORY,
  type IEpisodeRepository,
} from '@domain/repositories/IEpisode.repository';
import {
  ANIME_PUBLISH_EVENT,
  type IAnimePublisherEvent,
} from '@application/ports/IAnimePublisherEvent.port';
import {
  type IOutboxEventRepository,
  OUTBOX_PATTERN_TOKEN,
} from '@domain/repositories/IOutbox.repository';
import {
  ANIME_EVENT_FACTORY,
  type IAnimeEventFactory,
} from '@application/ports/IAnimeEventFactory.port';
import { ANIME_SERVICE_EVENT } from '@packages/messaging';

@Injectable()
export class UpdateAnimeUseCase {
  constructor(
    @Inject(ANIME_REPOSITORY)
    private readonly animeRepository: IAnimeRepository,
    @Inject(CATEGORY_REPOSITORY_TOKEN)
    private readonly categoryRepository: ICategoryRepository,
    @Inject(EPISODE_REPOSITORY)
    private readonly episodeRepository: IEpisodeRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
    @Inject(ANIME_PUBLISH_EVENT)
    private readonly animePublisherEvent: IAnimePublisherEvent,
    @Inject(OUTBOX_PATTERN_TOKEN)
    private readonly outboxEventRepository: IOutboxEventRepository,
    @Inject(ANIME_EVENT_FACTORY)
    private readonly animeEventFactory: IAnimeEventFactory,
  ) {}

  async execute(
    id: string,
    input: UpdateAnimeInput,
  ): Promise<Result<Anime, AppError>> {
    // 1. is anime existed
    const animeId = AnimeId.create(id);

    if (animeId.isErr()) return err(animeId.error);

    const anime = await this.animeRepository.findById(animeId.value);

    if (!anime) {
      return err(new AppError('ANIME_NOT_FOUND', `Anime ${id} is not found`));
    }

    // 2. get number of episode
    const episodes = await this.episodeRepository.countEpisodeByAnimeId(
      anime.getId(),
    );

    // 3. check business logic
    const updateAnime = anime.update({ ...input, episodes: episodes });

    if (updateAnime.isErr()) return err(updateAnime.error);

    // 4. get category name for index in elasticsearch
    const categories = await this.categoryRepository.findManyById(
      updateAnime.value.getCategories(),
    );

    if (categories.length === 0) {
      return err(
        new AppError('CATEGORY_NOT_FOUND', 'Anime must belong to a genre.'),
      );
    }

    const categoriesName = categories.map((cate) => cate.getTitle());

    // 5. update record
    await this.unitOfWork.runInTransaction(async () => {
      await this.animeRepository.updateAnime(updateAnime.value);

      if (updateAnime.value.getIsPublic()) {
        // 5.1 create payload
        const payload = this.animeEventFactory.updatedAnimeEvent(
          updateAnime.value,
          categoriesName,
        );

        if (payload.isErr()) throw payload.error;

        // 5.2 save outbox
        await this.outboxEventRepository.insertOutbox(
          {
            eventType: ANIME_SERVICE_EVENT.ANIME_UPDATED,
            aggregateType: 'ANIME',
            aggregateId: anime.getId().toString(),
          },
          payload.value,
        );
      } else {
        const deletedPayload = this.animeEventFactory.deletedAnimeEvent(
          updateAnime.value.getId(),
          null,
          null,
        );

        if (deletedPayload.isErr()) throw deletedPayload.error;

        await this.outboxEventRepository.insertOutbox(
          {
            eventType: ANIME_SERVICE_EVENT.ANIME_DELETED,
            aggregateType: 'ANIME',
            aggregateId: anime.getId().toString(),
          },
          deletedPayload.value,
        );
      }
    });

    return ok(updateAnime.value);
  }
}
