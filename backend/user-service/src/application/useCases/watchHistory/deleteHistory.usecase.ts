import {
  type IWatchHistoryRepository,
  WATCH_HISTORY_REPOSITORY,
} from '@domain/repositories/IWatchHistory.repository';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import { UserId } from '@domain/value-objects/userId.vo';
import { EpisodeId } from '@domain/value-objects/episodeId.vo';
import {
  CACHE_DATA,
  type ICacheData,
} from '@application/ports/ICacheData.port';

@Injectable()
export class DeleteHistoryUseCase {
  constructor(
    @Inject(WATCH_HISTORY_REPOSITORY)
    private readonly watchHistoryRepository: IWatchHistoryRepository,
    @Inject(CACHE_DATA) private readonly cacheData: ICacheData,
  ) {}

  async execute(
    userId: string,
    episodeId: string,
  ): Promise<Result<void, AppError>> {
    // 1. check userId
    const userResult = UserId.create(userId);
    if (userResult.isErr()) return err(userResult.error);

    // 2. check episodeId
    const episodeResult = EpisodeId.create(episodeId);
    if (episodeResult.isErr()) return err(episodeResult.error);

    // 3. has in history in database and cache
    const normalizedUserId = userResult.value.toString();
    const normalizedEpisodeId = episodeResult.value.toString();
    const watchKey = `watch:${normalizedUserId}:${normalizedEpisodeId}`;
    const watchDirtyKey = 'watch:dirty';
    const userHistoryKey = `watch:user:${normalizedUserId}`;
    const episodeHistoryKey = `watch:episode:${normalizedEpisodeId}`;

    const deletedWatchCacheCount = await this.cacheData.removeCacheData([
      watchKey,
    ]);

    await this.cacheData.removeSadd(watchDirtyKey, [watchKey]);
    await this.cacheData.removeSadd(userHistoryKey, [normalizedEpisodeId]);
    await this.cacheData.removeSadd(episodeHistoryKey, [normalizedUserId]);

    // 4. delete watch history
    const deletedDbCount = await this.watchHistoryRepository.deleteWatchHistory(
      userResult.value,
      episodeResult.value,
    );

    if (deletedWatchCacheCount === 0 && deletedDbCount === 0) {
      return err(
        new AppError('WATCH_HISTORY_NOT_FOUND', `Watch history not found`),
      );
    }

    return ok();
  }
}
