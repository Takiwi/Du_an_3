import { AppError, EntityId } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

export class FranchiseId extends EntityId {
  private constructor(id: string) {
    super(id);
  }

  static createId() {
    return new FranchiseId(EntityId.generateId());
  }

  static create(id: string): Result<FranchiseId, AppError> {
    const result = super.validateUUID(id);

    if (result.isErr()) return err(result.error);

    return ok(new FranchiseId(id));
  }

  static reconstitute(id: string) {
    return new FranchiseId(id);
  }
}
