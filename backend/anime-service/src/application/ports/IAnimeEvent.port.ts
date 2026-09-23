import { Anime } from '@domain/entities/anime/anime.entity';

export const ANIME_EVENT_TOKEN = 'IAnimeEvent';

export interface IAnimeEvent {
  created(
    anime: Anime,
    categoriesName: string[],
    description: string | undefined,
  );

  updated(
    anime: Anime,
    categoriesName: string[],
    description: string | undefined,
  );

  deleted(animeId: string);
}
