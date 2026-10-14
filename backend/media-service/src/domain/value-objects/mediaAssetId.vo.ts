import { AppError, EntityId } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

export class MediaAssetId extends EntityId {
  private constructor(id: string) {
    super(id);
  }

  static createId() {
    return new MediaAssetId(EntityId.generateId());
  }

  static create(id: string): Result<MediaAssetId, AppError> {
    const result = EntityId.validateUUID(id);

    if (result.isErr()) return err(result.error);

    return ok(new MediaAssetId(id));
  }

  static reconstitute(id: string) {
    return new MediaAssetId(id);
  }

  toString() {
    return this.id;
  }
}
