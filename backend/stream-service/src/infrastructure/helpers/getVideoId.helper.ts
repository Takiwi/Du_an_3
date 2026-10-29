import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

export function getVideoId(objectKey: string): Result<string, AppError> {
  const [, id, fileName, ...rest] = objectKey.split('/');
  if (
    objectKey.startsWith('episode/') &&
    id &&
    /^[0-9a-f-]{36}$/i.test(id) &&
    fileName === 'origin.mp4' &&
    rest.length === 0
  ) {
    return ok(id);
  }
  return err(new AppError('INVALID_OBJECT_KEY', 'Invalid video object key'));
}
