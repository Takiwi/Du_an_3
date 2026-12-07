import {
  CACHE_DATA,
  type ICacheData,
} from '@application/ports/ICacheData.port';
import {
  type IWatchHistoryRepository,
  WATCH_HISTORY_REPOSITORY,
} from '@domain/repositories/IWatchHistory.repository';
import { UserId } from '@domain/value-objects/userId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

@Injectable()
export class DeleteAllHistoryUseCase {
  constructor(
    @Inject(WATCH_HISTORY_REPOSITORY)
    private readonly watchHistoryRepository: IWatchHistoryRepository,
    @Inject(CACHE_DATA) private readonly cacheData: ICacheData,
  ) {}

  async execute(userId: string): Promise<Result<void, AppError>> {
    // 1. Validate userId
    const id = UserId.create(userId);
    if (id.isErr()) return err(id.error);

    // 2. Gather watch keys from dirty set first, then DB, so concurrent scheduler flushes cannot slip through
    const userKeyId = id.value.toString();
    const watchDirtyKey = 'watch:dirty';
    const userWatchPrefix = `watch:${userKeyId}:`;

    const dirtyKeys = (await this.cacheData.getSadd(watchDirtyKey)) ?? [];
    const dirtyUserWatchKeys = dirtyKeys.filter((key) =>
      key.startsWith(userWatchPrefix),
    );

    const dbEpisodeIds =
      await this.watchHistoryRepository.findEpisodeIdsByUserId(id.value);

    const dbWatchKeys = dbEpisodeIds.map((epId) => `${userWatchPrefix}${epId}`);

    const watchKeys = [...new Set([...dirtyUserWatchKeys, ...dbWatchKeys])];

    // 3. Delete watch cache keys and remove from dirty set
    let deletedCacheCount = 0;
    if (watchKeys.length > 0) {
      deletedCacheCount = await this.cacheData.removeCacheData(watchKeys);
      await this.cacheData.removeSadd(watchDirtyKey, watchKeys);
    }

    // 4. Delete watch history records in database
    const deletedDbCount =
      await this.watchHistoryRepository.deleteAllWatchHistory(id.value);

    if (deletedCacheCount === 0 && deletedDbCount === 0) {
      return err(
        new AppError('WATCH_HISTORY_NOT_FOUND', `Watch history not found`),
      );
    }

    return ok();
  }
}
