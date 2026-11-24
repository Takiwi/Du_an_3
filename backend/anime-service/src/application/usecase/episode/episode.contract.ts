export interface CreateEpisodeInput {
  title: string | null;
  animeId: string;
}

export interface UpdateEpisodeInput {
  title?: string | null;
  videoMediaId?: string;
}

export interface UpdateEpisodeStatusInput {
  videoMediaId: string;
  status: string;
  duration: bigint;
}

export interface GetEpisodeListInput {
  animeId: string;
  limit?: number;
  page?: number;
}
