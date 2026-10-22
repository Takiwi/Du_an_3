import { MediaAsset } from '@domain/entities/mediaAsset.entity';
import { MediaAssetId } from '@domain/value-objects/mediaAssetId.vo';
import { AppError } from '@packages/pattern';
import { Result } from 'neverthrow';

export const MEDIA_ASSET_TOKEN = 'IMediaAssetRepository';

export interface IMediaAssetRepository {
  findByObjectKey(objectKey: string): Promise<MediaAsset | null>;
  findById(mediaAssetId: MediaAssetId): Promise<MediaAsset>;

  changeStatusToUploaded(
    mediaId: MediaAssetId,
  ): Promise<Result<void, AppError>>;

  insertMediaAsset(
    mediaAsset: MediaAsset,
  ): Promise<Result<MediaAsset, AppError>>;
}
