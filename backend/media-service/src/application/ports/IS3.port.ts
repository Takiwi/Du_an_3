import { AppError } from '@packages/pattern';
import { Result } from 'neverthrow';

export interface CreateUploadUrlOutput {
  uploadUrl: string;
  fields: Record<string, string>;
  objectKey: string;
  expiresIn: number;
}

export const S3_TOKEN = 'IS3';

export interface IS3 {
  createUploadVideoUrl(
    objectKey: string,
    contentType: string,
  ): Promise<CreateUploadUrlOutput>;

  createUploadImageUrl(
    objectKey: string,
    contentType: string,
  ): Promise<CreateUploadUrlOutput>;

  getBufferObjectKey(objectKey: string): Promise<Result<Buffer, AppError>>;
  getFullBufferObjectKey(objectKey: string): Promise<Result<Buffer, AppError>>;
  getObjectSize(objectKey: string): Promise<number>;

  deleteObject(objectKey: string): Promise<void>;

  uploadBuffer(
    objectKey: string,
    buffer: Buffer,
    contentType: string,
  ): Promise<void>;

  updateContentType(objectKey: string, contentType: string): Promise<void>;
}
