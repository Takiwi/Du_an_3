import { Anime, AnimeSearchInput } from '../usecase/search.contract';

export const SEARCH_TOKEN = 'ISearch';

export interface AnimeResults {
  items: Anime[];
  total: number;
}

export type AnimeSearchQuery = AnimeSearchInput & {
  limit: number;
  page: number;
  sort: 'newest' | 'oldest' | 'popular' | 'rating';
};

export interface ISearch {
  anime(query: AnimeSearchQuery): Promise<AnimeResults>;
}
