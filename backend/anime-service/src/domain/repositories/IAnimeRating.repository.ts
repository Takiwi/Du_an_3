import { UserId } from '@domain/value-objects/userId.vo';

export const ANIME_RATING_REPOSITORY = 'IAnimeRatingRepository';

export interface AnimeRatingRecord {
  animeId: string;
  userId: string;
  score: number;
}

export interface IAnimeRatingRepository {
  findByAnimeIdAndUserId(
    animeId: string,
    userId: string,
  ): Promise<number | null>;

  insertAnimeRating(
    animeId: string,
    userId: string,
    score: number,
  ): Promise<void>;

  updateAnimeRating(
    animeId: string,
    userId: string,
    score: number,
  ): Promise<void>;

  deleteAnimeRating(animeId: string, userId: string): Promise<void>;

  findManyByUserId(userId: UserId): Promise<AnimeRatingRecord[]>;
}
