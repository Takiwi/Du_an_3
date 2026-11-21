import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

export class CommentContent {
  private readonly content: string;

  private constructor(content: string) {
    this.content = content;
  }

  static create(content: string): Result<CommentContent, AppError> {
    const rawContent = content.trim();

    if (rawContent === '') {
      return err(new AppError('INVALID_CONTENT', 'Comment content is empty'));
    }

    if (rawContent.length > 1000) {
      return err(
        new AppError(
          'CONTENT_TOO_LONG',
          'Comment content must not exceed 1000 characters',
        ),
      );
    }

    return ok(new CommentContent(rawContent));
  }

  static reconstitute(content: string) {
    return new CommentContent(content);
  }

  getValue() {
    return this.content;
  }
}
