export interface CreateEpisodeInput {
  title: string | null;
  episodeNumber?: number;
  duration: number;
  animeId: string;
}

export type UpdateEpisodeInput = Partial<CreateEpisodeInput> & {
  id: string;
  animeId: string;
  videoMediaId: string;
};
