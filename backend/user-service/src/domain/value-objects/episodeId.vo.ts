import { AppError, EntityId } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

export class EpisodeId extends EntityId {
  private constructor(id: string) {
    super(id);
  }

  static createId() {
    return new EpisodeId(EntityId.generateId());
  }

  static create(id: string): Result<EpisodeId, AppError> {
    const result = super.validateUUID(id);

    if (result.isErr()) return err(result.error);

    return ok(new EpisodeId(id));
  }

  static reconstitute(id: string) {
    return new EpisodeId(id);
  }

  toString(): string {
    return this.id;
  }
}
