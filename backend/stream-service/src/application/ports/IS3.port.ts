import { CreateStreamUrlResponse } from '@packages/grpc';
import { AppError } from '@packages/pattern';
import { Result } from 'neverthrow';
export interface CreateStreamUrlOutput {
  manifestUrl: string;
  signedParams: {
    Policy: string;
    Signature: string;
    'Key-Pair-Id': string;
  };
  expiresAt: number;
}

export const S3_TOKEN = 'IS3';

export interface IS3 {
  downloadFileFromS3(objectKey: string): Promise<Result<void, AppError>>;
  uploadHls(objectKey: string): Promise<Result<void, AppError>>;

  createStreamUrl(
    mediaAssetId: string,
    ttlSeconds?: number,
  ): CreateStreamUrlResponse;
}
