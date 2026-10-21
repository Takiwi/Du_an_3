import { AppError } from '@packages/pattern';
import { Result } from 'neverthrow';

export const S3_TOKEN = 'IS3';

export interface IS3 {
  downloadFileFromS3(objectKey: string): Promise<Result<void, AppError>>;
  uploadHls(objectKey: string): Promise<Result<void, AppError>>;
}
