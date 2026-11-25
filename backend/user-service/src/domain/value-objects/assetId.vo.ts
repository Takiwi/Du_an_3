import { AppError, EntityId } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

export class AssetId extends EntityId {
  private constructor(id: string) {
    super(id);
  }

  static createId() {
    return new AssetId(EntityId.generateId());
  }

  static create(id: string): Result<AssetId, AppError> {
    const result = super.validateUUID(id);

    if (result.isErr()) return err(result.error);

    return ok(new AssetId(id));
  }

  static reconstitute(id: string) {
    return new AssetId(id);
  }

  toString(): string {
    return this.id;
  }
}
