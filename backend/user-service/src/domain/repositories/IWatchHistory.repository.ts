import { EpisodeSnapshot } from '@domain/entities/episodeSnapshot/episodeSnapshot.entity';
import { WatchHistory } from '@domain/entities/watchHistory/watchHistory.entity';
import { EpisodeId } from '@domain/value-objects/episodeId.vo';
import { UserId } from '@domain/value-objects/userId.vo';

export const WATCH_HISTORY_REPOSITORY = 'IWatchHistoryRepository';

export interface WatchHistoryWithEpisode {
  history: WatchHistory;
  episode: EpisodeSnapshot;
}

export interface GetWatchHistory {
  items: WatchHistoryWithEpisode[];
  total: number;
}

export interface IWatchHistoryRepository {
  hashHistory(userId: UserId, episodeId: EpisodeId): Promise<boolean>;

  findByUserIdAndEpisodeId(
    userId: UserId,
    episodeId: EpisodeId,
  ): Promise<WatchHistory | null>;

  findEpisodeIdsByUserId(userId: UserId): Promise<string[]>;

  findUserEpisodePairsByEpisodeIds(
    episodeIds: EpisodeId[],
  ): Promise<Array<{ userId: string; episodeId: string }>>;

  insertOrUpdateWatchHistory(watchHistory: WatchHistory[]): Promise<void>;

  deleteWatchHistory(userId: UserId, episodeId: EpisodeId): Promise<number>;

  deleteAllWatchHistory(userId: UserId): Promise<number>;

  getAll(
    userId: UserId,
    page?: number,
    limit?: number,
  ): Promise<GetWatchHistory>;

  deleteByEpisodeId(episodeId: EpisodeId): Promise<number>;

  findManyEpisodeIdByUserId(userId: UserId): Promise<string[]>;
}
