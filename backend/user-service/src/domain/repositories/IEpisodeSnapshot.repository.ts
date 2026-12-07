import { EpisodeSnapshot } from '@domain/entities/episodeSnapshot/episodeSnapshot.entity';
import { AnimeId } from '@domain/value-objects/animeId.vo';
import { EpisodeId } from '@domain/value-objects/episodeId.vo';

export const EPISODE_SNAPSHOT_REPOSITORY = 'IEpisodeRepository';

export interface IEpisodeRepository {
  findById(episodeId: EpisodeId): Promise<EpisodeSnapshot | null>;

  findByAnimeId(animeId: AnimeId): Promise<EpisodeSnapshot[]>;

  findManyByIds(episodeIds: string[]): Promise<EpisodeSnapshot[]>;

  insertEpisode(episode: EpisodeSnapshot): Promise<void>;

  insertManyEpisode(episode: EpisodeSnapshot[]): Promise<number>;

  deleteEpisode(episodeId: EpisodeId): Promise<number>;

  deleteByAnimeId(animeId: AnimeId): Promise<number>;
}
