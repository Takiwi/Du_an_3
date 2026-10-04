import { IObjectStorage } from '@application/ports/IObjectStorage.port';
import { AnimeId } from '@domain/value-objects/animeId.vo';
import { EpisodeId } from '@domain/value-objects/episodeId.vo';
import { Injectable } from '@nestjs/common';

@Injectable()
export class ObjectStorageService implements IObjectStorage {
  createUploadUrl(animeId: AnimeId, episodeId: EpisodeId): Promise<string> {
    throw new Error('Method not implemented.');
  }
}
