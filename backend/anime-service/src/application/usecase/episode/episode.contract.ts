export interface CreateEpisodeInput {
  title: string | null;
  episodeNumber?: number;
  url: string | null;
  duration: number;
  animeId: string;
}

export type UpdateEpisodeInput = Partial<CreateEpisodeInput> & {
  id: string;
  animeId: string;
};
