import { AnimeId } from '@domain/value-objects/animeId.vo';
import { EpisodeId } from '@domain/value-objects/episodeId.vo';

export const ANIME_OBJECT_STORAGE = 'IObjectStorage';

export interface IObjectStorage {
  createUploadUrl(animeId: AnimeId, episodeId: EpisodeId): Promise<string>;
}
