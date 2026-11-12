import { AppError, EntityId } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

export class OwnerId extends EntityId {
  private constructor(id: string) {
    super(id);
  }

  static createId() {
    return new OwnerId(EntityId.generateId());
  }

  static create(id: string): Result<OwnerId, AppError> {
    const result = EntityId.validateUUID(id);

    if (result.isErr()) return err(result.error);

    return ok(new OwnerId(id));
  }

  static reconstitute(id: string) {
    return new OwnerId(id);
  }

  toString() {
    return this.id;
  }
}
