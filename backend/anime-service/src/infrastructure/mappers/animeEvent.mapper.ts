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

export class AnimeEvent implements IAnimeEventFactory {
  createdAnimeEventMapper = (
    anime: Anime,
    categoriesName: string[],
    description: string | null,
  ) => {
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
        rating: anime.getRating(),
        releaseDate: anime.getReleaseSchedule().getReleaseDate(),
        description: description,
      },
      ...envelope,
    });

    if (createdEvent.error)
      throw new AppError('CONVERT_FAIL', `${createdEvent.error.message}`);

    return createdEvent.data;
  };

  updatedAnimeEventMapper = (
    anime: Anime,
    categoriesName: string[],
    description: string | null | undefined,
  ) => {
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
        rating: anime.getRating(),
        releaseDate: anime.getReleaseSchedule().getReleaseDate(),
        description: description,
      },
      ...envelope,
    });

    if (updatedEvent.error) {
      throw new AppError('CONVERT_FAIL', `${updatedEvent.error.message}`);
    }

    return updatedEvent.data;
  };

  deletedAnimeEvent = (
    animeId: AnimeId,
    poster: AssetId | null,
    banner: AssetId | null,
  ): object => {
    const envelope = this.enveloper(ANIME_SERVICE_EVENT.ANIME_DELETED);

    const deletedEvent = deletedAnimeEvent.safeParse({
      data: {
        id: animeId.toString(),
        poster: poster?.toString(),
        banner: banner?.toString(),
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
