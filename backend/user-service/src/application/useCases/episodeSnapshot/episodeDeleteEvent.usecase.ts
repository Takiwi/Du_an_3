import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import { DeleteCacheDataUseCase } from '@application/useCases/common/deleteCacheData.usecase';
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
    private readonly deleteCacheDataUseCase: DeleteCacheDataUseCase,
    @Inject(LOGGER_TOKEN) private readonly logger: ILogger,
  ) {}

  async execute(episodeId: string): Promise<void> {
    const id = EpisodeId.reconstitute(episodeId);

    // 1. Collect watch cache targets before cascade delete removes WatchHistory rows
    const cacheTargets =
      await this.deleteCacheDataUseCase.collectEpisodeCacheTargets([episodeId]);

    // 2. Delete episode snapshot and comments in transaction
    const result = await this.unitOfWork.runInTransaction(async () => {
      const episode = await this.episodeRepository.deleteEpisode(id);
      const comments = await this.commentRepository.deleteByEpisodeId([id]);

      return {
        episode,
        comments,
      };
    });

    // 3. Delete episode and watch cache after transaction commits
    await this.deleteCacheDataUseCase.execute(
      cacheTargets.episodeIds,
      cacheTargets.watchKeys,
    );

    this.logger.info(
      `Number of deleted records: episode(${result.episode}), comment(${result.comments})`,
    );
  }
}
