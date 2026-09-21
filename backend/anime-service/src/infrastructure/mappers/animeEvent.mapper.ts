import { Anime } from '@domain/entities/anime/anime.entity';
import { animeDataSchema } from '@packages/contracts';
import { AppError } from '@packages/pattern';

export const animeEventMapper = (anime: Anime, version: number) => {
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
    isPublished: anime.getIsPublic(),
  });

  if (mapper.error) throw new AppError('CONVERT_FAIL', mapper.error.message);

  return {
    event: 'anime.created' as const,
    version,
    data: mapper.data,
  };
};
