import { IEpisodeEventFactory } from '@application/ports/IEpisodeEventFactory.port';
import {
  ANIME_SERVICE_EVENT,
  ANIME_SERVICE_EVENT_VERSION,
  deletedEpisodeEvent,
} from '@packages/messaging';
import { AppError } from '@packages/pattern';
import { randomUUID } from 'crypto';
import { err, ok, Result } from 'neverthrow';

export class EpisodeEvent implements IEpisodeEventFactory {
  deletedEpisodeEvent = (
    episodeId: string,
    mediaVideoId: string | null,
  ): Result<object, AppError> => {
    const envelope = this.enveloper(ANIME_SERVICE_EVENT.EPISODE_DELETE);

    const deletedEvent = deletedEpisodeEvent.safeParse({
      data: {
        episodeId,
        mediaVideoId,
      },
      ...envelope,
    });

    if (deletedEvent.error)
      return err(new AppError('CONVERT_FAIL', `${deletedEvent.error.message}`));

    return ok(deletedEvent.data);
  };

  private enveloper(event: string) {
    const eventId = randomUUID();

    return {
      eventId,
      version: ANIME_SERVICE_EVENT_VERSION,
      event,
      source: 'Anime-service',
      occurredAt: new Date().toLocaleDateString(),
    };
  }
}
