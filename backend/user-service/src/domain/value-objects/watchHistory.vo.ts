import { AppError, EntityId } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

export class WatchHistoryId extends EntityId {
  private constructor(id: string) {
    super(id);
  }

  static createId() {
    return new WatchHistoryId(EntityId.generateId());
  }

  static create(id: string): Result<WatchHistoryId, AppError> {
    const result = super.validateUUID(id);

    if (result.isErr()) return err(result.error);

    return ok(new WatchHistoryId(id));
  }

  static reconstitute(id: string) {
    return new WatchHistoryId(id);
  }

  toString(): string {
    return this.id;
  }
}
