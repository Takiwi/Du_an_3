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
  animeDescription: string | null;
  franchiseDescription: string | null;
  franchiseName: string | null;
}

export type UpdateAnimeInput = Partial<
  Omit<CreateAnimeInput, 'franchiseDescription' | 'franchiseName'>
>;
