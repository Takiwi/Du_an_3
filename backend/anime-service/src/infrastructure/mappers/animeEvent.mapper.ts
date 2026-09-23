import { Anime } from '@domain/entities/anime/anime.entity';
import {
  ANIME_CREATED_EVENT_VERSION,
  animeDataSchema,
} from '@packages/contracts';
import { AppError } from '@packages/pattern';
import { randomUUID } from 'crypto';

interface AnimeEvent {
  eventId: string;
  version: number;
  event: string;
  data: unknown;
}

export const animeEventMapper = (
  event: string,
  anime: Anime,
  description: string,
): AnimeEvent => {
  const mapper = animeDataSchema.safeParse({
    id: anime.getId().toString(),
    title: anime.getTitle(),
    authors: anime.getAuthor(),
    studios: anime.getStudio(),
    season: anime.getReleaseSchedule().getSeason(),
    categories: anime.getCategories().map((category) => category.toString()),
    status: anime.getStatus(),
    type: anime.getType(),
    views: anime.getViews(),
    rating: anime.getRating(),
    releaseDate: anime.getReleaseSchedule().getReleaseDate(),
    description: description,
  });

  if (mapper.error) throw new AppError('CONVERT_FAIL', mapper.error.message);

  const eventId = randomUUID();

  return {
    eventId: eventId,
    version: ANIME_CREATED_EVENT_VERSION,
    event: event,
    data: mapper.data,
  };
};
