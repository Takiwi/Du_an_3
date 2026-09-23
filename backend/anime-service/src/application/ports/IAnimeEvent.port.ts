import { Anime } from '@domain/entities/anime/anime.entity';

export const ANIME_EVENT_TOKEN = 'IAnimeEvent';

export interface IAnimeEvent {
  created(anime: Anime, description: string);
  updated(anime: Anime, description: string | undefined);
  deleted(animeId: string);
}
