import { Anime } from '@domain/entities/anime/anime.entity';

export interface CreateAnimeInput {
  title: string;
  author: string[];
  studio: string[];
  season: string;
  status: string;
  type: string;
  views: number;
  rating: number;
  categories: string[];
  releaseDate: Date | null;
  isPublished: boolean;
  description: string | null;
}

export type UpdateAnimeInput = Partial<CreateAnimeInput> & {
  banner?: string | null;
  poster?: string | null;
};

export interface AnimeWithFranchiseInput extends CreateAnimeInput {
  franchiseName: string | null;
  franchiseDescription: string | null;
}

export interface UpdateAnimeOutput extends CreateAnimeInput {
  id: string;
}

export interface GetAnimeListInput {
  season?: 'Winter' | 'Spring' | 'Summer' | 'Fall';
  categories?: string[];
  status?: 'COMING_SOON' | 'CURRENT_SHOWING' | 'COMPLETED';
  year?: number;
  page?: number;
  limit?: number;
  sort?: 'latest' | 'popular' | 'rating';
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface GetAnimeListOutput {
  items: Anime[];
  pagination: Pagination;
}
