import { FindByAnimeIdResponse } from '@packages/grpc';

export const ANIME_CLIENT = 'IAnimeClient';

export interface IAnimeClient {
  findByAnimeId(animeId: string): Promise<FindByAnimeIdResponse>;
}
