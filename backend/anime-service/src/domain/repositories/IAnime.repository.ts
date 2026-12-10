import { Anime } from '@domain/entities/anime/anime.entity';
import { AnimeId } from '@domain/value-objects/animeId.vo';

export const ANIME_REPOSITORY = 'IAnimeRepository';

export type AnimeListQuery = {
  season?: 'Winter' | 'Spring' | 'Summer' | 'Fall';
  categories?: string[];
  status?: 'COMING_SOON' | 'CURRENT_SHOWING' | 'COMPLETED';
  year?: number;
  page: number;
  limit: number;
  sort?: 'latest' | 'popular' | 'rating';
  includeUnpublished?: boolean;
};

export type AnimeListOutput = {
  items: Anime[];
  total: number;
};

export interface AnimeRatingStat {
  id: string;
  averageRating: number;
  ratingCount: number;
}

export interface AnimeConfirmOutput {
  title: string;
  poster: string | undefined;
  updateAt: Date | undefined;
}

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

  getAnimeSnapshot(animeId: AnimeId): Promise<AnimeConfirmOutput | null>;

  getAnimeList(query: AnimeListQuery): Promise<AnimeListOutput>;

  insertAnime(anime: Anime): Promise<void>;

  insertAnimeWithFranchise(franchiseId: string, anime: Anime): Promise<void>;

  updateAnime(anime: Anime): Promise<void>;

  deleteAnimeById(animeId: AnimeId): Promise<void>;

  getAnimeRatingStats(): Promise<AnimeRatingStat[]>;

  calculatorTotalAverage(): Promise<number>;

  updateWeightedRatingById(
    animeId: string,
    weightedRating: number,
  ): Promise<void>;
}
