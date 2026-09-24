import { Anime } from '@domain/entities/anime/anime.entity';
import {
  ANIME_CREATED_EVENT_VERSION,
  CreatedAnimeEventSchema,
} from '@packages/contracts';
import { AppError } from '@packages/pattern';
import { randomUUID } from 'crypto';

export const animeEventMapper = (
  event: string,
  anime: Anime,
  categoriesName: string[],
  description: string,
) => {
  const eventId = randomUUID();

  const test = CreatedAnimeEventSchema(eventId, event).safeParse({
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
      status: anime.getStatus(),
      type: anime.getType(),
      views: anime.getViews(),
      rating: anime.getRating(),
      releaseDate: anime.getReleaseSchedule().getReleaseDate(),
      description: description,
    },
  });

  if (test.error) throw new AppError('CONVERT_FAIL', `${test.error.message}`);

  return test.data;
};
