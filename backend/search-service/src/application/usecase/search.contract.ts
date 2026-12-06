export interface Anime {
  id: string;
  title: string;
  author: string[];
  studio: string[];
  releaseYear: number | null;
  season: string;
  categories: string[];
  status: string;
  type: string;
  views: number;
  rating: number;
  poster: string | null;
}

export type AnimeSearchInput = Partial<
  Pick<
    Anime,
    | 'title'
    | 'author'
    | 'studio'
    | 'season'
    | 'categories'
    | 'status'
    | 'type'
    | 'releaseYear'
  >
> & {
  limit?: number;
  page?: number;
  sort?: 'newest' | 'oldest' | 'popular' | 'rating';
};
