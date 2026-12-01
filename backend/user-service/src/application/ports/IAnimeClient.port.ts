import { EpisodeSnapshot } from '@domain/entities/episodeSnapshot/episodeSnapshot.entity';
import { FindByAnimeIdResponse } from '@packages/grpc';

export const ANIME_CLIENT = 'IAnimeClient';

export interface IAnimeClient {
  findByAnimeId(animeId: string): Promise<FindByAnimeIdResponse>;
  findByEpisodeId(episodeIds: string[]): Promise<EpisodeSnapshot[]>;
}
