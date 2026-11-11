import { MediaAsset } from '@domain/entities/mediaAsset.entity';
import { MediaAssetId } from '@domain/value-objects/mediaAssetId.vo';

export const MEDIA_ASSET_TOKEN = 'IMediaAssetRepository';

export interface IMediaAssetRepository {
  findByObjectKey(objectKey: string): Promise<MediaAsset | null>;
  findById(mediaAssetId: MediaAssetId): Promise<MediaAsset | null>;

  changeSizeAndStatusToUploaded(
    mediaAssetId: MediaAssetId,
    size: bigint,
  ): Promise<void>;

  updateMimeTypeAndStatus(
    mediaAssetId: MediaAssetId,
    mimeType: string,
  ): Promise<void>;

  deleteMediaAsset(mediaAssetId: MediaAssetId): Promise<void>;

  insertMediaAsset(mediaAsset: MediaAsset): Promise<MediaAsset>;
}
