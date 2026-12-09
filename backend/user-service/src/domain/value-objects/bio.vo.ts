import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

export class Bio {
  private readonly content: string;

  private constructor(content: string) {
    this.content = content;
  }

  static create(content: string): Result<Bio, AppError> {
    const rawContent = content.trim();

    if (rawContent === '') {
      return err(new AppError('INVALID_CONTENT', 'Bio content is empty'));
    }

    if (rawContent.length > 1000) {
      return err(
        new AppError(
          'CONTENT_TOO_LONG',
          'Bio content must not exceed 1000 characters',
        ),
      );
    }

    return ok(new Bio(rawContent));
  }

  static reconstitute(content: string) {
    return new Bio(content);
  }

  getValue() {
    return this.content;
  }
}
