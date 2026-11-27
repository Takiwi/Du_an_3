import { EpisodeId } from '@domain/value-objects/episodeId.vo';
import { FindByAnimeIdResponse, FindByEpisodeIdResponse } from '@packages/grpc';

export const ANIME_CLIENT = 'IAnimeClient';

export interface IAnimeClient {
  findByAnimeId(animeId: string): Promise<FindByAnimeIdResponse>;
  findByEpisodeId(episodeId: EpisodeId): Promise<FindByEpisodeIdResponse>;
}
