import { Anime } from '@domain/entities/anime/anime.entity';
import { AnimeId } from '@domain/value-objects/animeId.vo';
import { AssetId } from '@domain/value-objects/assetId.vo';
import { AppError } from '@packages/pattern';
import { Result } from 'neverthrow';

export const ANIME_EVENT_FACTORY = 'IAnimeEventFactory';

export interface IAnimeEventFactory {
  deletedAnimeEvent(
    animeId: AnimeId,
    poster: AssetId | null,
    banner: AssetId | null,
  ): Result<object, AppError>;

  createdAnimeEvent(
    anime: Anime,
    categoriesName: string[],
  ): Result<object, AppError>;

  updatedAnimeEvent(
    anime: Anime,
    categoriesName: string[],
  ): Result<object, AppError>;
}
