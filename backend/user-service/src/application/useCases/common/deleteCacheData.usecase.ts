import {
  CACHE_DATA,
  type ICacheData,
} from '@application/ports/ICacheData.port';
import {
  type IWatchHistoryRepository,
  WATCH_HISTORY_REPOSITORY,
} from '@domain/repositories/IWatchHistory.repository';
import { EpisodeId } from '@domain/value-objects/episodeId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';

export interface PreparedEpisodeCacheTargets {
  episodeIds: string[];
  watchKeys: string[];
}

@Injectable()
export class DeleteCacheDataUseCase {
  private readonly watchDirtyKey = 'watch:dirty';

  constructor(
    @Inject(CACHE_DATA) private readonly cacheData: ICacheData,
    @Inject(WATCH_HISTORY_REPOSITORY)
    private readonly watchHistoryRepository: IWatchHistoryRepository,
    @Inject(LOGGER_TOKEN)
    private readonly logger: ILogger,
  ) {}

  async collectEpisodeCacheTargets(
    episodeIds: string[],
  ): Promise<PreparedEpisodeCacheTargets> {
    const uniqueEpisodeIds = [...new Set(episodeIds)];
    if (uniqueEpisodeIds.length === 0) {
      return { episodeIds: [], watchKeys: [] };
    }

    // Read watch:dirty before DB so records flushed concurrently by scheduler are not missed
    const episodeIdSet = new Set(uniqueEpisodeIds);
    const dirtyWatchKeys = await this.findDirtyWatchKeys(episodeIdSet);

    const dbPairs =
      await this.watchHistoryRepository.findUserEpisodePairsByEpisodeIds(
        uniqueEpisodeIds.map((id) => EpisodeId.reconstitute(id)),
      );
    const dbWatchKeys = dbPairs.map(
      ({ userId, episodeId }) => `watch:${userId}:${episodeId}`,
    );

    return {
      episodeIds: uniqueEpisodeIds,
      watchKeys: [...new Set([...dirtyWatchKeys, ...dbWatchKeys])],
    };
  }

  async execute(
    episodeIds: string[],
    preloadedWatchKeys: string[] = [],
  ): Promise<void> {
    const uniqueEpisodeIds = [...new Set(episodeIds)];
    if (uniqueEpisodeIds.length === 0) return;

    const episodeIdSet = new Set(uniqueEpisodeIds);
    const currentDirtyWatchKeys = await this.findDirtyWatchKeys(episodeIdSet);
    const watchKeys = [
      ...new Set([...preloadedWatchKeys, ...currentDirtyWatchKeys]),
    ];
    const episodeKeys = uniqueEpisodeIds.map((id) => `episode:${id}`);

    await this.cacheData.removeCacheData([...episodeKeys, ...watchKeys]);

    if (watchKeys.length > 0) {
      await this.cacheData.removeSadd(this.watchDirtyKey, watchKeys);
    }

    this.logger.info(
      `Cleared Redis cache for ${uniqueEpisodeIds.length} episode(s), ${watchKeys.length} watch key(s)`,
    );
  }

  private async findDirtyWatchKeys(
    episodeIdSet: Set<string>,
  ): Promise<string[]> {
    const dirtyKeys = (await this.cacheData.getSadd(this.watchDirtyKey)) ?? [];

    return dirtyKeys.filter((key) => {
      if (!key.startsWith('watch:')) return false;
      const parts = key.split(':');
      const epId = parts[2];
      return parts.length === 3 && epId !== undefined && episodeIdSet.has(epId);
    });
  }
}
