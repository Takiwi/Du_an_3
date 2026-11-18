import { AnimeId } from '@domain/value-objects/animeId.vo';
import { AssetId } from '@domain/value-objects/assetId.vo';

export const ANIME_EVENT_FACTORY = 'IAnimeEventFactory';

export interface IAnimeEventFactory {
  deletedAnimeEvent(
    animeId: AnimeId,
    poster: AssetId | null,
    banner: AssetId | null,
  ): object;
}
