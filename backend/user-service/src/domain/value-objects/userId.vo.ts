import { AppError, EntityId } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

export class UserId extends EntityId {
  private constructor(id: string) {
    super(id);
  }

  static createId() {
    return new UserId(EntityId.generateId());
  }

  static create(id: string): Result<UserId, AppError> {
    const result = EntityId.validateUUID(id);

    if (result.isErr()) return err(result.error);

    return ok(new UserId(id));
  }

  static reconstitute(id: string) {
    return new UserId(id);
  }

  toString() {
    return this.id;
  }
}
