import { Anime } from '@domain/entities/anime/anime.entity';
import {
  ANIME_CREATED_EVENT_VERSION,
  CreatedAnimeEventSchema,
  DeletedAnimeEventSchema,
  UpdatedAnimeEventSchema,
} from '@packages/contracts';
import { AppError } from '@packages/pattern';
import { randomUUID } from 'crypto';

export class EventMapper {
  static createdAnimeEventMapper = (
    event: string,
    anime: Anime,
    categoriesName: string[],
    description: string,
  ) => {
    const eventId = randomUUID();

    const createdEvent = CreatedAnimeEventSchema(eventId, event).safeParse({
      eventId,
      version: ANIME_CREATED_EVENT_VERSION,
      event: event,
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
    });

    if (createdEvent.error)
      throw new AppError('CONVERT_FAIL', `${createdEvent.error.message}`);

    return createdEvent.data;
  };

  static updatedAnimeEventMapper = (
    event: string,
    anime: Anime,
    categoriesName: string[],
    description: string,
  ) => {
    const eventId = randomUUID();

    const updatedEvent = UpdatedAnimeEventSchema(eventId, event).safeParse({
      eventId,
      version: ANIME_CREATED_EVENT_VERSION,
      event: event,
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
    });

    if (updatedEvent.error) {
      throw new AppError('CONVERT_FAIL', `${updatedEvent.error.message}`);
    }

    return updatedEvent.data;
  };

  static DeletedAnimeEventMapper = (id: string, event: string) => {
    const eventId = randomUUID();

    const deletedEvent = DeletedAnimeEventSchema(eventId, event).safeParse({
      eventId,
      event,
      version: ANIME_CREATED_EVENT_VERSION,
      data: {
        id,
      },
    });

    if (deletedEvent.error)
      throw new AppError('CONVERT_FAIL', `${deletedEvent.error.message}`);

    return deletedEvent.data;
  };
}
