import {
  CACHE_DATA,
  type ICacheData,
} from '@application/ports/ICacheData.port';
import { HandleWatchHistory } from '@application/useCases/watchHistory/handleWatchHistory.usecase';
import {
  WatchHistoryCache,
  WatchHistoryType,
} from '@application/useCases/watchHistory/watchHistory.contract';
import { Inject, Injectable } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';

@Injectable()
export class WatchHistoryScheduler {
  private isRunning = false;

  constructor(
    @Inject(CACHE_DATA) private readonly cacheData: ICacheData,
    @Inject(LOGGER_TOKEN) private readonly logger: ILogger,
    private readonly handleWatchHistory: HandleWatchHistory,
  ) {}

  @Interval(30000)
  async createOrUpdateWatchHistory() {
    if (this.isRunning) return;
    this.isRunning = true;

    const dirtySetKey = 'watch:dirty';

    try {
      const keys = await this.cacheData.getSaddWatchDirty(dirtySetKey);
      if (!keys || keys.length === 0) return;

      const watchHistories: WatchHistoryType[] = [];
      const unverifiedEpisodeIds = new Set<string>();
      const validKeys: string[] = [];
      const staleKeys: string[] = [];

      for (const itemKey of keys) {
        const result = await this.cacheData.getCacheData<WatchHistoryType>(
          itemKey,
          WatchHistoryCache,
        );

        if (result.isErr()) {
          this.logger.error(
            `Error cache (${itemKey}): ${result.error.message}`,
          );
          staleKeys.push(itemKey);
          continue;
        }

        if (!result.value) {
          staleKeys.push(itemKey);
          continue;
        }

        validKeys.push(itemKey);
        watchHistories.push(result.value);

        if (!result.value.verified) {
          unverifiedEpisodeIds.add(result.value.episodeId);
        }
      }

      if (staleKeys.length > 0) {
        await this.cacheData.removeSaddWatchDirty(dirtySetKey, staleKeys);
      }

      if (watchHistories.length === 0) return;

      const result = await this.handleWatchHistory.execute({
        episodeIds: [...unverifiedEpisodeIds],
        watchHistories,
      });

      if (result.isErr()) {
        this.logger.error(
          `Failed to flush watch histories: ${result.error.message}`,
        );
        return;
      }

      await this.cacheData.removeSaddWatchDirty(dirtySetKey, validKeys);
    } catch (error) {
      this.logger.error(
        'Unexpected error in WatchHistoryScheduler',
        error instanceof Error ? error : undefined,
      );
    } finally {
      this.isRunning = false;
    }
  }
}
