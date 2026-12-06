import {
  type ICacheData,
  CACHE_DATA,
} from '@application/ports/ICacheData.port';
import {
  type IPayloadMapper,
  PAYLOAD_MAPPER,
} from '@application/ports/IPayloadMapper.port';
import { WatchHistory } from '@domain/entities/watchHistory/watchHistory.entity';
import {
  EPISODE_SNAPSHOT_REPOSITORY,
  type IEpisodeRepository,
} from '@domain/repositories/IEpisodeSnapshot.repository';
import {
  type IWatchHistoryRepository,
  WATCH_HISTORY_REPOSITORY,
} from '@domain/repositories/IWatchHistory.repository';
import { EpisodeId } from '@domain/value-objects/episodeId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import {
  EpisodeSnapshotCache,
  EpisodeSnapshotType,
} from '../episodeSnapshot/episodeSnapshot.contract';
import {
  WatchHistoryCache,
  WatchHistoryInput,
  WatchHistoryType,
} from './watchHistory.contract';

@Injectable()
export class WatchProgressCache {
  constructor(
    @Inject(CACHE_DATA) private readonly cacheData: ICacheData,
    @Inject(EPISODE_SNAPSHOT_REPOSITORY)
    private readonly episodeRepository: IEpisodeRepository,
    @Inject(WATCH_HISTORY_REPOSITORY)
    private readonly watchHistoryRepository: IWatchHistoryRepository,
    @Inject(PAYLOAD_MAPPER) private readonly payloadMapper: IPayloadMapper,
  ) {}

  async execute(
    id: string,
    input: WatchHistoryInput,
  ): Promise<Result<void, AppError>> {
    // 1. Validate IDs and input values
    const validated = WatchHistory.create({
      userId: id,
      episodeId: input.episodeId,
      progressSeconds: input.progressSeconds,
      durationSeconds: 0,
      lastWatchAt: input.lastWatchAt,
    });

    if (validated.isErr()) return err(validated.error);

    const userId = validated.value.getUserId();
    const episodeId = validated.value.getEpisodeId();

    const episodeKey = `episode:${episodeId.toString()}`;
    const watchKey = `watch:${userId.toString()}:${episodeId.toString()}`;
    const watchDirtyKey = 'watch:dirty';
    const userHistoryKey = `watch:user:${userId.toString()}`;
    const episodeHistoryKey = `watch:episode:${episodeId.toString()}`;
    const episodeTtl = this.cacheData.getEpisodeTtl();
    const watchTtl = this.cacheData.getWatchCacheTtl();

    // 2. Check episode snapshot in cache -> DB
    const verifiedResult = await this.resolveEpisodeVerified(
      episodeId,
      episodeKey,
      episodeTtl,
    );
    if (verifiedResult.isErr()) return err(verifiedResult.error);
    const verified = verifiedResult.value;

    // 3. Check latest timestamp in cache -> DB to reject stale requests
    const watchHistory = await this.cacheData.getCacheData<WatchHistoryType>(
      watchKey,
      WatchHistoryCache,
    );

    if (watchHistory.isErr()) return err(watchHistory.error);

    const existingLastWatchAt = watchHistory.value
      ? watchHistory.value.lastWatchAt
      : ((
          await this.watchHistoryRepository.findByUserIdAndEpisodeId(
            userId,
            episodeId,
          )
        )?.getLastWatchAt() ?? null);

    if (
      existingLastWatchAt &&
      existingLastWatchAt.getTime() >= input.lastWatchAt.getTime()
    ) {
      return err(
        new AppError(
          'INVALID_LAST_WATCH_AT',
          'Last watch time must be newer than the previous record',
        ),
      );
    }

    // 4. Write new progress to Redis and mark key as dirty for batch flush and add user history
    const payload = this.payloadMapper.toCacheValue(
      {
        userId: userId.toString(),
        episodeId: episodeId.toString(),
        progressSeconds: validated.value.getProgressSeconds(),
        lastWatchAt: validated.value.getLastWatchAt(),
        verified,
      },
      WatchHistoryCache,
    );

    if (payload.isErr()) return err(payload.error);

    await this.cacheData.setCacheData(watchKey, payload.value, watchTtl);
    await this.cacheData.setSadd(watchDirtyKey, watchKey);
    await this.cacheData.setSadd(
      userHistoryKey,
      episodeId.toString(),
      watchTtl,
    );
    await this.cacheData.setSadd(
      episodeHistoryKey,
      userId.toString(),
      watchTtl,
    );

    return ok();
  }

  private async resolveEpisodeVerified(
    episodeId: EpisodeId,
    episodeKey: string,
    episodeTtl: number,
  ): Promise<Result<boolean, AppError>> {
    const episodeCache = await this.cacheData.getCacheData<EpisodeSnapshotType>(
      episodeKey,
      EpisodeSnapshotCache,
    );

    if (episodeCache.isErr()) return err(episodeCache.error);
    if (episodeCache.value) return ok(true);

    const episodeDatabase = await this.episodeRepository.findById(episodeId);
    if (!episodeDatabase) return ok(false);

    const payload = this.payloadMapper.toCacheValue(
      {
        id: episodeDatabase.getId().toString(),
        title: episodeDatabase.getTitle(),
        duration: episodeDatabase.getDuration(),
        episodeNumber: episodeDatabase.getEpisodeNumber(),
        thumbnail: episodeDatabase.getThumbnail()?.toString() ?? null,
        updateAt: episodeDatabase.getUpdateAt(),
      },
      EpisodeSnapshotCache,
    );

    if (payload.isErr()) return err(payload.error);

    await this.cacheData.setCacheData(episodeKey, payload.value, episodeTtl);

    return ok(true);
  }
}
