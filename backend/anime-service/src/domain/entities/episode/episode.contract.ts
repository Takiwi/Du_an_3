export interface BaseEpisode {
  title: string | null;
  episodeNumber: number;
  url: string | null;
  duration: number;
}

export interface PureEpisode extends BaseEpisode {
  id: string;
}

export type UpdateEpisodeProps = Partial<BaseEpisode>;
