import {
  type IUserProfileRepository,
  USER_PROFILE_REPOSITORY,
} from '@domain/repositories/IUserProfile.repository';
import {
  type IWatchHistoryRepository,
  WATCH_HISTORY_REPOSITORY,
} from '@domain/repositories/IWatchHistory.repository';
import { Inject, Injectable } from '@nestjs/common';
import { UserId } from '@domain/value-objects/userId.vo';
import { err, ok, Result } from 'neverthrow';
import { AppError } from '@packages/pattern';
import {
  EPISODE_SNAPSHOT_REPOSITORY,
  type IEpisodeRepository,
} from '@domain/repositories/IEpisodeSnapshot.repository';
import { WatchedStatOutput } from './watchHistory.contract';

@Injectable()
export class WatchStatisticsUseCase {
  constructor(
    @Inject(USER_PROFILE_REPOSITORY)
    private readonly userProfileRepository: IUserProfileRepository,
    @Inject(WATCH_HISTORY_REPOSITORY)
    private readonly watchHistoryRepository: IWatchHistoryRepository,
    @Inject(EPISODE_SNAPSHOT_REPOSITORY)
    private readonly episodeRepository: IEpisodeRepository,
  ) {}

  async execute(userId: string): Promise<Result<WatchedStatOutput, AppError>> {
    // 1. check userId
    const id = UserId.create(userId);
    if (id.isErr()) return err(id.error);

    const user = await this.userProfileRepository.findById(id.value);

    if (!user) {
      return err(new AppError('USER_NOT_FOUND', `User (${userId}) not found`));
    }

    // 2. watched & timeWatched calculator from actual watch history progress
    const { items } = await this.watchHistoryRepository.getAll(
      id.value,
      1,
      10000,
    );

    if (items.length === 0) {
      return ok({
        watched: 0,
        timeWatched: 0,
      });
    }

    let watchedCount = 0;
    let timeWatched = 0;
    for (const item of items) {
      if (item.history.getCompleted()) {
        watchedCount += 1;
      }
      const duration = item.episode.getDuration();
      const progress = item.history.getProgressSeconds();
      timeWatched += duration > 0 ? Math.min(progress, duration) : progress;
    }

    return ok({
      watched: watchedCount,
      timeWatched,
    });
  }
}
