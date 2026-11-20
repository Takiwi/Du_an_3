import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import {
  EPISODE_REPOSITORY,
  type IEpisodeRepository,
} from '@domain/repositories/IEpisode.repository';
import {
  type IOutboxEventRepository,
  OUTBOX_PATTERN_TOKEN,
} from '@domain/repositories/IOutbox.repository';
import { EpisodeId } from '@domain/value-objects/episodeId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import { ANIME_SERVICE_EVENT } from '@packages/messaging';
import {
  EPISODE_EVENT_FACTORY,
  type IEpisodeEventFactory,
} from '@application/ports/IEpisodeEventFactory.port';

@Injectable()
export class DeleteEpisodeUseCase {
  constructor(
    @Inject(EPISODE_REPOSITORY)
    private readonly episodeRepository: IEpisodeRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
    @Inject(OUTBOX_PATTERN_TOKEN)
    private readonly outboxEvent: IOutboxEventRepository,
    @Inject(EPISODE_EVENT_FACTORY)
    private readonly episodeEventFactory: IEpisodeEventFactory,
  ) {}

  async execute(episodeId: string): Promise<Result<void, AppError>> {
    // 1. check episode
    const id = EpisodeId.create(episodeId);

    if (id.isErr()) return err(id.error);

    const episode = await this.episodeRepository.findById(id.value);

    if (!episode)
      return err(
        new AppError('EPISODE_NOT_FOUND', `Episode ${episodeId} not found`),
      );

    // 2. delete episode
    await this.unitOfWork.runInTransaction(async () => {
      await this.episodeRepository.deleteEpisode(id.value);

      const mediaVideoId = episode.getVideoMediaId();

      // If the episode has a media asset, then delete the asset in the media service
      if (mediaVideoId) {
        // event wrapper
        const payload =
          this.episodeEventFactory.deletedEpisodeEvent(mediaVideoId);

        if (payload.isErr()) throw payload.error;

        await this.outboxEvent.insertOutbox(
          {
            eventType: ANIME_SERVICE_EVENT.EPISODE_DELETE,
            aggregateType: 'Episode',
            aggregateId: episode.getId().toString(),
          },
          payload.value,
        );
      }
    });

    return ok();
  }
}
