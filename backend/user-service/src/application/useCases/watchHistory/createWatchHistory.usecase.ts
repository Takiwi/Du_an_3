import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import { CreateWatchHistoryInput } from './watchHistory.contract';
import { UserId } from '@domain/value-objects/userId.vo';
import {
  type IUserProfileRepository,
  USER_PROFILE_REPOSITORY,
} from '@domain/repositories/IUserProfile.repository';
import { EpisodeId } from '@domain/value-objects/episodeId.vo';
import {
  EPISODE_SNAPSHOT_REPOSITORY,
  type IEpisodeRepository,
} from '@domain/repositories/IEpisodeSnapshot.repository';
import {
  ANIME_CLIENT,
  type IAnimeClient,
} from '@application/ports/IAnimeClient.port';
import {
  type IWatchHistoryRepository,
  WATCH_HISTORY_REPOSITORY,
} from '@domain/repositories/IWatchHistory.repository';
import { EpisodeSnapshot } from '@domain/entities/episodeSnapshot/episodeSnapshot.entity';
import { WatchHistory } from '@domain/entities/watchHistory/watchHistory.entity';

@Injectable()
export class CreateWatchHistoryUseCase {
  constructor(
    @Inject(USER_PROFILE_REPOSITORY)
    private readonly userProfileRepository: IUserProfileRepository,
    @Inject(EPISODE_SNAPSHOT_REPOSITORY)
    private readonly episodeRepository: IEpisodeRepository,
    @Inject(ANIME_CLIENT) private readonly animeClient: IAnimeClient,
    @Inject(WATCH_HISTORY_REPOSITORY)
    private readonly watchHistoryRepository: IWatchHistoryRepository,
  ) {}

  async execute(
    id: string,
    input: CreateWatchHistoryInput,
  ): Promise<Result<void, AppError>> {
    // 1. check userId
    const userId = UserId.create(id);
    if (userId.isErr()) return err(userId.error);

    const user = await this.userProfileRepository.findById(userId.value);

    if (!user) {
      return err(new AppError('USER_NOT_FOUND', `User (${id}) not found`));
    }

    // 2. check history
    const episodeId = EpisodeId.create(input.episodeId);
    if (episodeId.isErr()) return err(episodeId.error);

    // 3. check episode in episode snapshot
    const episode = await this.episodeRepository.findById(episodeId.value);

    if (!episode) {
      // 3.1 find in anime-service
      try {
        const result = await this.animeClient.findByEpisodeId(episodeId.value);

        if (!result) {
          return err(
            new AppError(
              'EPISODE_NOT_FOUND',
              `Episode (${input.episodeId}) not found`,
            ),
          );
        }

        // 3.2 save episode
        const updateAt = result.updateAt
          ? new Date(Number(result.updateAt.seconds) * 1000)
          : null;

        const episodeSnapshot = EpisodeSnapshot.create({
          id: episodeId.value.toString(),
          title: result.title ?? null,
          episodeNumber: result.episodeNumber,
          thumbnail: result.thumbnail ?? null,
          updateAt,
        });

        if (episodeSnapshot.isErr()) return err(episodeSnapshot.error);

        await this.episodeRepository.insertEpisode(episodeSnapshot.value);
      } catch (error) {
        if (error instanceof AppError) {
          return err(error);
        }

        return err(
          new AppError(
            'EPISODE_NOT_FOUND',
            `Episode (${input.episodeId}) is not found`,
          ),
        );
      }
    }

    // 4. create or update history
    const watchHistory = WatchHistory.create({
      userId: id,
      episodeId: input.episodeId,
      durationSeconds: input.durationSeconds,
      processSeconds: input.processSeconds,
      lastWatchAt: input.lastWatchAt,
    });

    if (watchHistory.isErr()) return err(watchHistory.error);

    await this.watchHistoryRepository.insertOrUpdateWatchHistory(
      watchHistory.value,
    );

    return ok();
  }
}
