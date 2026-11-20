import {
  ANIME_EVENT_FACTORY,
  type IAnimeEventFactory,
} from '@application/ports/IAnimeEventFactory.port';
import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import {
  ANIME_REPOSITORY,
  type IAnimeRepository,
} from '@domain/repositories/IAnime.repository';
import {
  type IOutboxEventRepository,
  OUTBOX_PATTERN_TOKEN,
} from '@domain/repositories/IOutbox.repository';
import { AnimeId } from '@domain/value-objects/animeId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { ANIME_SERVICE_EVENT } from '@packages/messaging';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

@Injectable()
export class DeleteAnimeUseCase {
  constructor(
    @Inject(ANIME_REPOSITORY)
    private readonly animeRepository: IAnimeRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
    @Inject(OUTBOX_PATTERN_TOKEN)
    private readonly outboxEvent: IOutboxEventRepository,
    @Inject(ANIME_EVENT_FACTORY)
    private readonly animeEventFactory: IAnimeEventFactory,
  ) {}

  async execute(id: string): Promise<Result<void, AppError>> {
    // is anime exists
    const animeId = AnimeId.create(id);

    if (animeId.isErr()) return err(animeId.error);

    const anime = await this.animeRepository.findById(animeId.value);

    if (!anime)
      return err(new AppError('ANIME_NOT_FOUND', `Anime ${id} is not found`));

    // delete anime and anime relation
    await this.unitOfWork.runInTransaction(async () => {
      await this.animeRepository.deleteAnimeById(animeId.value);

      // outbox pattern
      if (anime.getBanner() || anime.getPoster()) {
        const payload = this.animeEventFactory.deletedAnimeEvent(
          animeId.value,
          anime.getPoster(),
          anime.getBanner(),
        );

        if (payload.isErr()) throw payload.error;

        await this.outboxEvent.insertOutbox(
          {
            aggregateId: anime.getId().toString(),
            aggregateType: 'Anime',
            eventType: ANIME_SERVICE_EVENT.ANIME_DELETED,
          },
          payload,
        );
      }
    });

    return ok();
  }
}
