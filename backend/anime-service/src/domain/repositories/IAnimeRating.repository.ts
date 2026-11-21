export const ANIME_RATING_REPOSITORY = 'IAnimeRatingRepository';

export interface AnimeRatingRecord {
  animeId: string;
  userId: string;
  score: number;
  weightedScore: number;
}

export interface AnimeRatingStat {
  animeId: string;
  averageScore: number;
  count: number;
}

export interface AnimeRankingItem {
  animeId: string;
  weightedScore: number;
  count: number;
  averageScore: number;
}

export interface IAnimeRatingRepository {
  getAll(): Promise<AnimeRatingRecord[]>;

  findByAnimeIdAndUserId(
    animeId: string,
    userId: string,
  ): Promise<number | null>;

  calculatorTotalAverage(): Promise<number>;

  countRating(animeId: string): Promise<number>;

  insertAnimeRating(
    animeId: string,
    userId: string,
    score: number,
    weightedScore: number,
  ): Promise<void>;

  updateAnimeRating(
    animeId: string,
    userId: string,
    score: number,
    weightedScore: number,
  ): Promise<void>;

  updateManyAnimeRating(
    animeId: string,
    userId: string,
    score: number,
    weightedScore: number,
  ): Promise<void>;

  updateWeightedScoreByAnimeId(
    animeId: string,
    weightedScore: number,
  ): Promise<void>;

  deleteAnimeRating(animeId: string, userId: string): Promise<void>;

  getAnimeRatingStats(): Promise<AnimeRatingStat[]>;

  getRanking(limit?: number, offset?: number): Promise<AnimeRankingItem[]>;
}
