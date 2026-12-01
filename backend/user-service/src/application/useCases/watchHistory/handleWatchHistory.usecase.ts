import {
  ANIME_CLIENT,
  type IAnimeClient,
} from '@application/ports/IAnimeClient.port';
import {
  type Cache,
  CACHE_DATA,
  type ICacheData,
} from '@application/ports/ICacheData.port';
import {
  type IPayloadMapper,
  PAYLOAD_MAPPER,
} from '@application/ports/IPayloadMapper.port';
import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import { EpisodeSnapshot } from '@domain/entities/episodeSnapshot/episodeSnapshot.entity';
import { WatchHistory } from '@domain/entities/watchHistory/watchHistory.entity';
import {
  EPISODE_SNAPSHOT_REPOSITORY,
  type IEpisodeRepository,
} from '@domain/repositories/IEpisodeSnapshot.repository';
import {
  type IWatchHistoryRepository,
  WATCH_HISTORY_REPOSITORY,
} from '@domain/repositories/IWatchHistory.repository';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import { EpisodeSnapshotCache } from '../episodeSnapshot/episodeSnapshot.contract';
import { HandleInput, WatchHistoryCache } from './watchHistory.contract';

@Injectable()
export class HandleWatchHistory {
  constructor(
    @Inject(EPISODE_SNAPSHOT_REPOSITORY)
    private readonly episodeRepository: IEpisodeRepository,
    @Inject(WATCH_HISTORY_REPOSITORY)
    private readonly watchHistoryRepository: IWatchHistoryRepository,
    @Inject(ANIME_CLIENT) private readonly animeClient: IAnimeClient,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
    @Inject(CACHE_DATA) private readonly cacheData: ICacheData,
    @Inject(PAYLOAD_MAPPER) private readonly payloadMapper: IPayloadMapper,
  ) {}

  async execute(input: HandleInput): Promise<Result<void, AppError>> {
    if (input.watchHistories.length === 0) return ok();

    const uniqueUnverifiedIds = [...new Set(input.episodeIds)];
    const allEpisodeIds = [
      ...new Set(input.watchHistories.map((item) => item.episodeId)),
    ];

    // 1. Fetch missing episode snapshots via gRPC (only for unverified IDs)
    let fetchedEpisodes: EpisodeSnapshot[] = [];
    if (uniqueUnverifiedIds.length > 0) {
      try {
        fetchedEpisodes =
          await this.animeClient.findByEpisodeId(uniqueUnverifiedIds);
      } catch (error) {
        if (error instanceof AppError) return err(error);
        return err(
          new AppError(
            'ANIME_SERVICE_UNAVAILABLE',
            'Failed to fetch episode snapshots from anime service',
          ),
        );
      }
    }

    // 2. Load existing DB snapshots so verified items also know episode duration
    const fetchedIds = new Set(
      fetchedEpisodes.map((ep) => ep.getId().toString()),
    );
    const remainingIds = allEpisodeIds.filter((id) => !fetchedIds.has(id));
    const existingEpisodes =
      remainingIds.length > 0
        ? await this.episodeRepository.findManyByIds(remainingIds)
        : [];

    const episodeMap = new Map<string, EpisodeSnapshot>(
      [...fetchedEpisodes, ...existingEpisodes].map((ep) => [
        ep.getId().toString(),
        ep,
      ]),
    );

    // 3. Only persist watch histories whose episode snapshot actually exists
    const validItems = input.watchHistories.filter((item) =>
      episodeMap.has(item.episodeId),
    );

    if (validItems.length === 0) return ok();

    const watchHistories = validItems.map((item) => {
      const episode = episodeMap.get(item.episodeId)!;
      const duration = episode.getDuration();
      const completed =
        duration > 0 ? item.progressSeconds / duration >= 0.9 : false;

      return WatchHistory.reconstitute({
        userId: item.userId,
        episodeId: item.episodeId,
        progressSeconds: item.progressSeconds,
        lastWatchAt: item.lastWatchAt,
        completed,
      });
    });

    // 4. Commit DB changes first inside transaction
    await this.unitOfWork.runInTransaction(async () => {
      if (fetchedEpisodes.length > 0) {
        await this.episodeRepository.insertManyEpisode(fetchedEpisodes);
      }

      await this.watchHistoryRepository.insertOrUpdateWatchHistory(
        watchHistories,
      );
    });

    // 5. Update Redis cache after DB transaction succeeds
    const watchTtl = this.cacheData.getWatchCacheTtl();
    const episodeTtl = this.cacheData.getEpisodeTtl();
    const allCacheData: Cache[] = [];

    for (const item of fetchedEpisodes) {
      const serialized = this.payloadMapper.toCacheValue(
        {
          id: item.getId().toString(),
          title: item.getTitle(),
          thumbnail: item.getThumbnail()?.toString() ?? null,
          updateAt: item.getUpdateAt(),
          episodeNumber: item.getEpisodeNumber(),
          duration: item.getDuration(),
        },
        EpisodeSnapshotCache,
      );

      if (serialized.isOk()) {
        allCacheData.push({
          key: `episode:${item.getId().toString()}`,
          value: serialized.value,
          ttl: episodeTtl,
        });
      }
    }

    for (const item of validItems) {
      const serialized = this.payloadMapper.toCacheValue(
        { ...item, verified: true },
        WatchHistoryCache,
      );

      if (serialized.isOk()) {
        allCacheData.push({
          key: `watch:${item.userId}:${item.episodeId}`,
          value: serialized.value,
          ttl: watchTtl,
        });
      }
    }

    await this.cacheData.setMultiCache(allCacheData);

    return ok();
  }
}
