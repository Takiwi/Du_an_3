export interface CreateEpisodeInput {
  title: string | null;
  animeId: string;
}

export type UpdateEpisodeInput = Partial<CreateEpisodeInput> & {
  animeId: string;
  episodeNumber: number;
  videoMediaId: string;
};

export interface UpdateEpisodeStatusInput {
  videoMediaId: string;
  status: string;
  duration: bigint;
}
