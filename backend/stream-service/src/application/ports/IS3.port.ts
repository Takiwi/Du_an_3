import { AppError } from '@packages/pattern';
import { Result } from 'neverthrow';
export interface SignedParams {
  policy: string;
  signature: string;
  keyPairId: string;
}
export interface CreateStreamUrlOutput {
  manifestUrl: string;
  signedParams: SignedParams | undefined;
  expiresAt: number;
}

export const S3_TOKEN = 'IS3';

export interface IS3 {
  downloadFileFromS3(objectKey: string): Promise<Result<void, AppError>>;
  uploadHls(objectKey: string): Promise<Result<void, AppError>>;

  createStreamUrl(
    mediaAssetId: string,
    ttlSeconds?: number,
  ): CreateStreamUrlOutput;
}
