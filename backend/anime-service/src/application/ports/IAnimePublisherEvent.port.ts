export const ANIME_PUBLISH_EVENT = 'IAnimePublisherEvent';

export interface IAnimePublisherEvent {
  fanoutPublish(pattern: string, payload: unknown);
  topicPublish(pattern: string, payload: unknown);
}
