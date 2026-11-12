export interface CreateEpisodeInput {
  title: string | null;
  animeId: string;
}

export interface UpdateEpisodeInput {
  title?: string | null;
  episodeNumber?: number;
  videoMediaId?: string;
}

export interface UpdateEpisodeStatusInput {
  videoMediaId: string;
  status: string;
  duration: bigint;
}
