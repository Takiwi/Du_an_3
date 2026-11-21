import { AppError, EntityId } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

export class CommentId extends EntityId {
  private constructor(id: string) {
    super(id);
  }

  static createId() {
    return new CommentId(EntityId.generateId());
  }

  static create(id: string): Result<CommentId, AppError> {
    const result = EntityId.validateUUID(id);

    if (result.isErr()) return err(result.error);

    return ok(new CommentId(id));
  }

  static reconstitute(id: string) {
    return new CommentId(id);
  }

  toString() {
    return this.id;
  }
}
