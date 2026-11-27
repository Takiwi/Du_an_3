import { EpisodeId } from '@domain/value-objects/episodeId.vo';
import { UserId } from '@domain/value-objects/userId.vo';
import { WatchHistoryId } from '@domain/value-objects/watchHistory.vo';
import { BaseWatchHistory, PureWatchHistory } from './watchHitory.contract';
import { err, ok, Result } from 'neverthrow';
import { AppError } from '@packages/pattern';

export class WatchHistory {
  private readonly id: WatchHistoryId;
  private userId: UserId;
  private episodeId: EpisodeId;
  private processSeconds: number;
  private durationSeconds: number;
  private completed: boolean;
  private lastWatchAt: Date;

  private constructor(
    id: WatchHistoryId,
    userId: UserId,
    episodeId: EpisodeId,
    processSeconds: number,
    durationSeconds: number,
    completed: boolean,
    lastWatchAt: Date,
  ) {
    this.id = id;
    this.userId = userId;
    this.processSeconds = processSeconds;
    this.episodeId = episodeId;
    this.durationSeconds = durationSeconds;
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
    if (props.durationSeconds < 0 || props.processSeconds < 0) {
      return err(
        new AppError(
          'INVALID_VIEWING_TIME',
          'Duration or process must be greater than to 0',
        ),
      );
    }

    if (
      !Number.isInteger(props.durationSeconds) ||
      !Number.isInteger(props.processSeconds)
    ) {
      return err(
        new AppError(
          'INVALID_VIEWING_TIME',
          'Duration or process must be a integer',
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
        ? props.processSeconds / props.durationSeconds >= 0.9
        : false;

    // 4. check id and return
    const id = props.id
      ? WatchHistoryId.create(props.id)
      : WatchHistoryId.createId();

    if (id instanceof WatchHistoryId) {
      return ok(
        new WatchHistory(
          id,
          userId,
          episodeId,
          props.processSeconds,
          props.durationSeconds,
          completed,
          props.lastWatchAt,
        ),
      );
    }

    if (id.isErr()) return err(id.error);

    return ok(
      new WatchHistory(
        id.value,
        userId,
        episodeId,
        props.processSeconds,
        props.durationSeconds,
        completed,
        props.lastWatchAt,
      ),
    );
  }

  static reconstitute(props: PureWatchHistory) {
    const watchHistoryId = WatchHistoryId.reconstitute(props.id);
    const episodeId = EpisodeId.reconstitute(props.episodeId);
    const userId = UserId.reconstitute(props.userId);

    return new WatchHistory(
      watchHistoryId,
      userId,
      episodeId,
      props.processSeconds,
      props.durationSeconds,
      props.completed,
      props.lastWatchAt,
    );
  }

  getId() {
    return this.id;
  }

  getUserId() {
    return this.userId;
  }

  getEpisodeId() {
    return this.episodeId;
  }

  getProcessSeconds() {
    return this.processSeconds;
  }

  getDurationSeconds() {
    return this.durationSeconds;
  }

  getCompleted() {
    return this.completed;
  }

  getLastWatchAt() {
    return this.lastWatchAt;
  }
}
