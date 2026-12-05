import { WatchHistory } from '@domain/entities/watchHistory/watchHistory.entity';
import { EpisodeId } from '@domain/value-objects/episodeId.vo';
import { UserId } from '@domain/value-objects/userId.vo';

export const WATCH_HISTORY_REPOSITORY = 'IWatchHistoryRepository';

export interface GetWatchHistory {
  item: WatchHistory[];
  total: number;
}

export interface IWatchHistoryRepository {
  hashHistory(userId: UserId, episodeId: EpisodeId): Promise<boolean>;

  findByUserIdAndEpisodeId(
    userId: UserId,
    episodeId: EpisodeId,
  ): Promise<WatchHistory | null>;

  insertOrUpdateWatchHistory(watchHistory: WatchHistory[]): Promise<void>;

  deleteWatchHistory(userId: UserId, episodeId: EpisodeId): Promise<number>;

  deleteAllWatchHistory(userId: UserId): Promise<number>;

  getAll(
    userId: UserId,
    page?: number,
    limit?: number,
  ): Promise<GetWatchHistory>;
}
