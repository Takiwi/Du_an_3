export interface BaseEpisode {
  id: string | null;
  title: string | null;
  episodeNumber: number;
  videoMediaId: string | null;
  duration: bigint | null;
  status: string | null;
  thumbnail: string | null;
}

export interface PureEpisode extends BaseEpisode {
  id: string;
  status: string;
}

export interface DefaultEpisodeInput {
  title: string | null;
  episodeNumber: number;
}

export type UpdateEpisodeProps = Partial<BaseEpisode>;

export type Status = 'DRAFT' | 'PROCESSING' | 'READY' | 'PUBLISHED' | 'FAILED';
