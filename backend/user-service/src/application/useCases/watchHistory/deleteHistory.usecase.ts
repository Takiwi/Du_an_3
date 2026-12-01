import {
  type IWatchHistoryRepository,
  WATCH_HISTORY_REPOSITORY,
} from '@domain/repositories/IWatchHistory.repository';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import { UserId } from '@domain/value-objects/userId.vo';
import { EpisodeId } from '@domain/value-objects/episodeId.vo';

@Injectable()
export class DeleteHistoryUseCase {
  constructor(
    @Inject(WATCH_HISTORY_REPOSITORY)
    private readonly watchHistoryRepository: IWatchHistoryRepository,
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

    // 3. has in history
    const watchHistory = await this.watchHistoryRepository.hashHistory(
      userResult.value,
      episodeResult.value,
    );

    if (!watchHistory) {
      return err(
        new AppError('WATCH_HISTORY_NOT_FOUND', `Watch history not found`),
      );
    }

    // 4. delete watch history
    await this.watchHistoryRepository.deleteWatchHistory(
      userResult.value,
      episodeResult.value,
    );

    return ok();
  }
}
