export const ANIME_RATING_REPOSITORY = 'IAnimeRatingRepository';

export interface IAnimeRatingRepository {
  findByAnimeIdAndUserId(
    animeId: string,
    userId: string,
  ): Promise<number | null>;

  countRating(animeId: string): Promise<number>;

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
}
