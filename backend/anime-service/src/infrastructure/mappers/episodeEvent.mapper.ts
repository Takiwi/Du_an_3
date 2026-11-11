import { IEventFactory } from '@application/ports/IEventFactory.port';
import {
  ANIME_SERVICE_EVENT,
  ANIME_SERVICE_EVENT_VERSION,
  deletedEpisodeEvent,
} from '@packages/messaging';
import { AppError } from '@packages/pattern';
import { randomUUID } from 'crypto';

export class EpisodeEvent implements IEventFactory {
  deletedEpisodeEventMapper = (episodeId: string) => {
    const envelope = this.enveloper(ANIME_SERVICE_EVENT.EPISODE_DELETE);

    const deletedEvent = deletedEpisodeEvent.safeParse({
      data: {
        episodeId,
      },
      ...envelope,
    });

    if (deletedEvent.error)
      throw new AppError('CONVERT_FAIL', `${deletedEvent.error.message}`);

    return deletedEvent.data;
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
