import {
  CACHE_DATA,
  type ICacheData,
} from '@application/ports/ICacheData.port';
import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import {
  COMMENT_REPOSITORY,
  type ICommentRepository,
} from '@domain/repositories/IComment.repository';
import {
  EPISODE_SNAPSHOT_REPOSITORY,
  type IEpisodeRepository,
} from '@domain/repositories/IEpisodeSnapshot.repository';
import { EpisodeId } from '@domain/value-objects/episodeId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';

@Injectable()
export class EpisodeEventDeleteUseCase {
  constructor(
    @Inject(EPISODE_SNAPSHOT_REPOSITORY)
    private readonly episodeRepository: IEpisodeRepository,
    @Inject(COMMENT_REPOSITORY)
    private readonly commentRepository: ICommentRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
    @Inject(CACHE_DATA) private readonly cacheData: ICacheData,
    @Inject(LOGGER_TOKEN) private readonly logger: ILogger,
  ) {}

  async execute(episodeId: string): Promise<void> {
    // 1. delete episode
    const id = EpisodeId.reconstitute(episodeId);

    const result = await this.unitOfWork.runInTransaction(async () => {
      const episode = await this.episodeRepository.deleteEpisode(id);

      const comments = await this.commentRepository.deleteByEpisodeId(id);

      return {
        episode,
        comments,
      };
    });

    // 2. create key
    const episodeKey = `episode:${episodeId}`;
    const watchDirtyKey = `watch:dirty`;
    const episodeHistoryKey = `watch:episode:${episodeId}`;

    // 3. get userId and delete all cache
    const userIds = await this.cacheData.getSadd(episodeHistoryKey);

    if (userIds && userIds.length > 0) {
      await Promise.all(
        userIds.map((uid) =>
          this.cacheData.removeSadd(`watch:user:${uid}`, [episodeId]),
        ),
      );

      const watchKeys = userIds.map((uid) => `watch:${uid}:${episodeId}`);
      await this.cacheData.removeCacheData(watchKeys);
      await this.cacheData.removeSadd(watchDirtyKey, watchKeys);
    }

    await this.cacheData.removeCacheData([episodeKey, episodeHistoryKey]);

    this.logger.info(
      `Number of deleted records: episode(${result.episode}), comment(${result.comments})`,
    );
  }
}
