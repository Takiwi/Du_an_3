export const EPISODE_EVENT_FACTORY = 'IEpisodeEventFactory';

export interface IEpisodeEventFactory {
  deletedEpisodeEventMapper(episodeId: string): object;
}
