import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import { DeleteCacheDataUseCase } from '@application/useCases/common/deleteCacheData.usecase';
import {
  ANIME_SNAPSHOT_REPOSITORY,
  type IAnimeSnapshotRepository,
} from '@domain/repositories/IAnimeSnapshot.repository';
import {
  COMMENT_REPOSITORY,
  type ICommentRepository,
} from '@domain/repositories/IComment.repository';
import {
  EPISODE_SNAPSHOT_REPOSITORY,
  type IEpisodeRepository,
} from '@domain/repositories/IEpisodeSnapshot.repository';
import { AnimeId } from '@domain/value-objects/animeId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';

@Injectable()
export class AnimeDeleteEventUseCase {
  constructor(
    @Inject(ANIME_SNAPSHOT_REPOSITORY)
    private readonly animeSnapshotRepository: IAnimeSnapshotRepository,
    @Inject(EPISODE_SNAPSHOT_REPOSITORY)
    private readonly episodeRepository: IEpisodeRepository,
    @Inject(COMMENT_REPOSITORY)
    private readonly commentRepository: ICommentRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
    private readonly deleteCacheDataUseCase: DeleteCacheDataUseCase,
    @Inject(LOGGER_TOKEN)
    private readonly logger: ILogger,
  ) {}

  async execute(animeId: string): Promise<void> {
    const id = AnimeId.reconstitute(animeId);

    // 1. Find episode IDs and collect watch cache targets before cascade delete
    const episodeIds = (await this.episodeRepository.findByAnimeId(id)).map(
      (episode) => episode.getId(),
    );
    const episodeIdStrings = episodeIds.map((epId) => epId.toString());
    const cacheTargets =
      await this.deleteCacheDataUseCase.collectEpisodeCacheTargets(
        episodeIdStrings,
      );

    // 2. Delete anime snapshot, episode snapshots (cascades WatchHistory), and comments in transaction
    const result = await this.unitOfWork.runInTransaction(async () => {
      const animeCount = await this.animeSnapshotRepository.deleteAnime(id);
      const episodeCount = await this.episodeRepository.deleteByAnimeId(id);

      let commentCount = 0;
      if (episodeIds.length > 0) {
        commentCount =
          await this.commentRepository.deleteByEpisodeId(episodeIds);
      }

      return {
        anime: animeCount,
        episode: episodeCount,
        comment: commentCount,
      };
    });

    // 3. Delete episode and watch cache after transaction commits
    await this.deleteCacheDataUseCase.execute(
      cacheTargets.episodeIds,
      cacheTargets.watchKeys,
    );

    this.logger.info(
      `Number of deleted records: anime(${result.anime}), episode(${result.episode}), comment(${result.comment})`,
    );
  }
}
