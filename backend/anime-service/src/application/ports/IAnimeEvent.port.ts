import { Anime } from '@domain/entities/anime/anime.entity';

export const ANIME_EVENT_TOKEN = 'IAnimeEvent';

export interface IAnimeEvent {
  created(anime: Anime, categoriesName: string[], description: string | null);

  updated(
    anime: Anime,
    categoriesName: string[],
    description: string | null | undefined,
  );

  deleted(animeId: string);
}
