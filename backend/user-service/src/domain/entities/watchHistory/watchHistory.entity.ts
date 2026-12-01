import { EpisodeId } from '@domain/value-objects/episodeId.vo';
import { UserId } from '@domain/value-objects/userId.vo';
import { BaseWatchHistory, PureWatchHistory } from './watchHitory.contract';
import { err, ok, Result } from 'neverthrow';
import { AppError } from '@packages/pattern';

export class WatchHistory {
  private userId: UserId;
  private episodeId: EpisodeId;
  private progressSeconds: number;
  private completed: boolean;
  private lastWatchAt: Date | null;

  private constructor(
    userId: UserId,
    episodeId: EpisodeId,
    progressSeconds: number,
    completed: boolean,
    lastWatchAt: Date | null,
  ) {
    this.userId = userId;
    this.progressSeconds = progressSeconds;
    this.episodeId = episodeId;
    this.completed = completed;
    this.lastWatchAt = lastWatchAt;
  }

  static create(props: BaseWatchHistory): Result<WatchHistory, AppError> {
    // 1. check id
    const combined = Result.combine([
      EpisodeId.create(props.episodeId),
      UserId.create(props.userId),
    ]);

    if (combined.isErr()) return err(combined.error);

    const [episodeId, userId] = combined.value;

    // 2. check time
    if (!Number.isInteger(props.progressSeconds) || props.progressSeconds < 0) {
      return err(
        new AppError(
          'INVALID_VIEWING_TIME',
          'Progress seconds must be a non-negative integer',
        ),
      );
    }

    if (
      !(props.lastWatchAt instanceof Date) ||
      Number.isNaN(props.lastWatchAt.getTime()) ||
      props.lastWatchAt.getTime() > Date.now()
    ) {
      return err(
        new AppError(
          'INVALID_LAST_WATCH_AT',
          'Last watch time cannot be in the future',
        ),
      );
    }

    // 3. handle completed
    const completed =
      props.durationSeconds > 0
        ? props.progressSeconds / props.durationSeconds >= 0.9
        : false;

    return ok(
      new WatchHistory(
        userId,
        episodeId,
        props.progressSeconds,
        completed,
        props.lastWatchAt,
      ),
    );
  }

  static reconstitute(props: PureWatchHistory) {
    const episodeId = EpisodeId.reconstitute(props.episodeId);
    const userId = UserId.reconstitute(props.userId);

    return new WatchHistory(
      userId,
      episodeId,
      props.progressSeconds,
      props.completed,
      props.lastWatchAt,
    );
  }

  getUserId() {
    return this.userId;
  }

  getEpisodeId() {
    return this.episodeId;
  }

  getProgressSeconds() {
    return this.progressSeconds;
  }

  getCompleted() {
    return this.completed;
  }

  getLastWatchAt() {
    return this.lastWatchAt;
  }
}
