import { IAnimeEventFactory } from '@application/ports/IAnimeEventFactory.port';
import { Anime } from '@domain/entities/anime/anime.entity';
import { AnimeId } from '@domain/value-objects/animeId.vo';
import { AssetId } from '@domain/value-objects/assetId.vo';
import {
  ANIME_SERVICE_EVENT_VERSION,
  ANIME_SERVICE_EVENT,
  createdAnimeEvent,
  deletedAnimeEvent,
  updatedAnimeEvent,
} from '@packages/messaging';
import { AppError } from '@packages/pattern';
import { randomUUID } from 'crypto';
import { err, ok, Result } from 'neverthrow';

export class AnimeEvent implements IAnimeEventFactory {
  createdAnimeEvent = (anime: Anime, categoriesName: string[]) => {
    const envelope = this.enveloper(ANIME_SERVICE_EVENT.ANIME_CREATED);

    const createdEvent = createdAnimeEvent.safeParse({
      data: {
        id: anime.getId().toString(),
        title: anime.getTitle(),
        authors: anime.getAuthor(),
        studios: anime.getStudio(),
        type: anime.getType(),
        season: anime.getReleaseSchedule().getSeason(),
        categories: categoriesName,
        status: anime.getStatus(),
        views: anime.getViews(),
        rating: anime.getRating().getAverageScore(),
        releaseDate: anime.getReleaseSchedule().getReleaseDate(),
        poster: anime.getPoster()
          ? `images/poster/${anime.getPoster()!.toString()}/`
          : null,
      },
      ...envelope,
    });

    if (createdEvent.error)
      return err(new AppError('CONVERT_FAIL', `${createdEvent.error.message}`));

    return ok(createdEvent.data);
  };

  updatedAnimeEvent = (
    anime: Anime,
    categoriesName: string[],
  ): Result<object, AppError> => {
    const envelope = this.enveloper(ANIME_SERVICE_EVENT.ANIME_UPDATED);

    const updatedEvent = updatedAnimeEvent.safeParse({
      data: {
        id: anime.getId().toString(),
        title: anime.getTitle(),
        authors: anime.getAuthor(),
        studios: anime.getStudio(),
        season: anime.getReleaseSchedule().getSeason(),
        categories: categoriesName,
        type: anime.getType(),
        status: anime.getStatus(),
        views: anime.getViews(),
        rating: anime.getRating().getAverageScore(),
        releaseDate: anime.getReleaseSchedule().getReleaseDate(),
        poster: anime.getPoster()
          ? `images/poster/${anime.getPoster()!.toString()}/`
          : null,
      },
      ...envelope,
    });

    if (updatedEvent.error) {
      return err(new AppError('CONVERT_FAIL', `${updatedEvent.error.message}`));
    }

    return ok(updatedEvent.data);
  };

  deletedAnimeEvent = (
    animeId: AnimeId,
    poster: AssetId | null,
    banner: AssetId | null,
  ): Result<object, AppError> => {
    const envelope = this.enveloper(ANIME_SERVICE_EVENT.ANIME_DELETED);

    const deletedEvent = deletedAnimeEvent.safeParse({
      data: {
        id: animeId.toString(),
        poster: poster ? poster.toString() : null,
        banner: banner ? banner.toString() : null,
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
