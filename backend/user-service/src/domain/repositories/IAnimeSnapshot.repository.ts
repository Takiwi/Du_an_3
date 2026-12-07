import { AnimeSnapshot } from '@domain/entities/animeSnapshot/animeSnapshot.entity';
import { AnimeId } from '@domain/value-objects/animeId.vo';

export const ANIME_SNAPSHOT_REPOSITORY = 'IAnimeSnapshotRepository';

export interface IAnimeSnapshotRepository {
  findById(animeId: AnimeId): Promise<AnimeSnapshot | null>;

  insertAnime(animeSnapshot: AnimeSnapshot): Promise<void>;

  deleteAnime(animeId: AnimeId): Promise<number>;

  updateAnime(animeSnapshot: AnimeSnapshot): Promise<number>;
}
