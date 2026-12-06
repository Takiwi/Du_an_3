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
    // 1. check userId
    const id = UserId.create(userId);
    if (id.isErr()) return err(id.error);

    // 2. create keys
    const userKeyId = id.value.toString();
    const watchDirtyKey = 'watch:dirty';
    const userHistoryKey = `watch:user:${userKeyId}`;

    // 3. create watch key and episode history key
    const episodeIds = (await this.cacheData.getSadd(userHistoryKey)) ?? [];

    const watchKeys = episodeIds.map((epId) => `watch:${userKeyId}:${epId}`);
    const episodeHistoryKey = episodeIds.map((id) => `watch:episode:${id}`);

    // 4. delete all watch cache
    let deletedCacheCount = 0;
    if (watchKeys.length > 0) {
      deletedCacheCount = await this.cacheData.removeCacheData(watchKeys);
      await this.cacheData.removeSadd(watchDirtyKey, watchKeys);
    }

    await this.cacheData.removeSadd(userHistoryKey);
    await Promise.all(
      episodeHistoryKey.map((key) =>
        this.cacheData.removeSadd(key, [userKeyId]),
      ),
    );

    // 5. delete watch history in database
    const watchHistory =
      await this.watchHistoryRepository.deleteAllWatchHistory(id.value);

    if (deletedCacheCount === 0 && watchHistory === 0) {
      return err(
        new AppError('WATCH_HISTORY_NOT_FOUND', `Watch history not found`),
      );
    }

    return ok();
  }
}
