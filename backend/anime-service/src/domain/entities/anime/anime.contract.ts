export type Status = 'COMING_SOON' | 'CURRENT_SHOWING' | 'COMPLETED';
export type Types = 'TV_SHOW' | 'MOVIE' | 'OVE' | 'SPECIAL';

export interface BaseAnime {
  id?: string;
  title: string;
  season: string;
  author: string[];
  studio: string[];
}
export interface FullAnime extends BaseAnime {
  status: string;
  categories: string[];
  type: string;
  views: number;
  isPublished: boolean;
  releaseDate: Date | null;
  description: string | null;
  banner?: string | null;
  poster?: string | null;
  totalEpisodes: number | null;
}

export interface PureAnime extends FullAnime {
  id: string;
  averageRating: number;
  ratingCount: number;
}

export type AnimeUpdateProps = Partial<FullAnime> & {
  episodes?: number;
};
