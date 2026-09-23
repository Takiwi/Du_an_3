import { Anime } from '@domain/entities/anime/anime.entity';
import { AnimeId } from '@domain/value-objects/animeId.vo';
import { AppError } from '@packages/pattern';
import { Result } from 'neverthrow';

export const ANIME_REPOSITORY = 'IAnimeRepository';

export interface IAnimeRepository {
  findManyById(ids: AnimeId[]): Promise<Anime[]>;
  findById(id: AnimeId): Promise<Anime | null>;
  findByUnique(
    title: string,
    season: string,
    author: string[],
    studio: string[],
  ): Promise<Result<Anime | null, AppError>>;

  insertAnime(
    anime: Anime,
    description: string | undefined,
  ): Promise<Result<void, AppError>>;

  updateAnime(
    anime: Anime,
    description: string | undefined,
  ): Promise<Result<void, AppError>>;

  deleteAnimeById(animeId: AnimeId): Promise<Result<void, AppError>>;

  isExistsOrInsert(
    anime: Anime,
    description: string | undefined,
  ): Promise<Result<Anime, AppError>>;
  isExistsManyId(ids: AnimeId[]): Promise<string[]>;
}
