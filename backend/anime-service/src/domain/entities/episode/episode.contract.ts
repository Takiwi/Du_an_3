export interface BaseEpisode {
  title: string | null;
  episodeNumber: number;
  videoMediaId: string | null;
  duration: number;
  status: string | null;
}

export interface PureEpisode extends BaseEpisode {
  id: string;
  status: string;
}

export type UpdateEpisodeProps = Partial<BaseEpisode>;

export type Status = 'DRAFT' | 'PROCESSING' | 'READY' | 'PUBLISHED' | 'FAILED';
