export interface BaseAnime {
  id?: string;
  title: string;
  poster: string | null;
  updateAt: Date | null;
}

export interface FullAnime extends BaseAnime {
  id: string;
}

export type AnimeUpdateProps = Partial<Omit<BaseAnime, 'id'>>;
