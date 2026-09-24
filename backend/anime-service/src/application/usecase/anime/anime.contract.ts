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
  franchiseId?: string;
  description?: string;
}

export type UpdateAnimeInput = Partial<CreateAnimeInput>;
