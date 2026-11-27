import { EpisodeSnapshot } from '@domain/entities/episodeSnapshot/episodeSnapshot.entity';
import { EpisodeId } from '@domain/value-objects/episodeId.vo';

export const EPISODE_SNAPSHOT_REPOSITORY = 'IEpisodeRepository';

export interface IEpisodeRepository {
  findById(episodeId: EpisodeId): Promise<EpisodeSnapshot | null>;

  insertEpisode(episode: EpisodeSnapshot): Promise<void>;
}
