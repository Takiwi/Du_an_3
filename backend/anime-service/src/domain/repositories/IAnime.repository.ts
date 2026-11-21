import { Anime } from '@domain/entities/anime/anime.entity';
import { AnimeId } from '@domain/value-objects/animeId.vo';

export const ANIME_REPOSITORY = 'IAnimeRepository';

export interface IAnimeRepository {
  findManyById(ids: AnimeId[]): Promise<Anime[]>;
  findById(id: AnimeId): Promise<Anime | null>;
  findByUnique(
    title: string,
    season: string,
    author: string[],
    studio: string[],
  ): Promise<Anime | null>;
  findMyById(ids: AnimeId[]): Promise<Anime[]>;

  getAnimeList(
    season: 'Winter' | 'Spring' | 'Summer' | 'Fall',
    year: number,
    category: string,
    status: string,
    page?: number,
    limit?: number,
    sort?: 'latest' | 'popular' | 'rating',
  ): Promise<Anime[]>;

  insertAnime(anime: Anime): Promise<void>;

  insertAnimeWithFranchise(franchiseId: string, anime: Anime): Promise<void>;

  updateAnime(anime: Anime): Promise<void>;

  deleteAnimeById(animeId: AnimeId): Promise<void>;
}
