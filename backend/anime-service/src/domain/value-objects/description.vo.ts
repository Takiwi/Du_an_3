import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

export class Description {
  private constructor(readonly value: string) {}

  static create(raw?: string | null): Result<Description | null, AppError> {
    const v = raw?.trim();

    if (!v) return ok(null);
    if (v.length > 1000)
      return err(
        new AppError('INVALID_DESCRIPTION', 'Description longer than 1000'),
      );
    return ok(new Description(v));
  }

  static reconstitute(description: string | null) {
    if (!description) return null;
    return new Description(description);
  }

  getValue() {
    return this.value;
  }
}
