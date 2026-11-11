export const EVENT_FACTORY_TOKEN = 'IEventFactory';

export interface IEventFactory {
  deletedEpisodeEventMapper(episodeId: string): object;
}
