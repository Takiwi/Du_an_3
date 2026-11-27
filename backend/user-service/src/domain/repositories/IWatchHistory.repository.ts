import { WatchHistory } from '@domain/entities/watchHistory/watchHistory.entity';
import { EpisodeId } from '@domain/value-objects/episodeId.vo';
import { UserId } from '@domain/value-objects/userId.vo';

export const WATCH_HISTORY_REPOSITORY = 'IWatchHistoryRepository';

export interface IWatchHistoryRepository {
  hashHistory(userId: UserId, episodeId: EpisodeId): Promise<boolean>;

  insertOrUpdateWatchHistory(watchHistory: WatchHistory): Promise<void>;
}
