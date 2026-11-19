import { Status } from '@domain/entities/mediaAsset.contract';
import { MediaAsset } from '@domain/entities/mediaAsset.entity';
import { MediaAssetId } from '@domain/value-objects/mediaAssetId.vo';
import { OwnerId } from '@domain/value-objects/ownerId.vo';

export const MEDIA_ASSET_TOKEN = 'IMediaAssetRepository';

export interface IMediaAssetRepository {
  findByObjectKey(objectKey: string): Promise<MediaAsset | null>;
  findById(mediaAssetId: MediaAssetId): Promise<MediaAsset | null>;

  findByOwnerIdAndPurposeAndStatus(
    ownerId: OwnerId,
    purpose: string,
    status: string,
  ): Promise<MediaAsset | null>;

  findActiveAssetByOwnerAndPurpose(
    ownerId: OwnerId,
    purpose: string,
    excludeId?: MediaAssetId,
  ): Promise<MediaAsset | null>;

  changeSizeAndStatusToUploaded(
    mediaAssetId: MediaAssetId,
    size: bigint,
  ): Promise<void>;

  updateMimeTypeAndStatus(
    mediaAssetId: MediaAssetId,
    mimeType: string,
  ): Promise<void>;

  updateMediaAssetStatus(
    mediaAssetId: MediaAssetId,
    status: Status,
  ): Promise<void>;

  deleteMediaAsset(mediaAssetId: MediaAssetId): Promise<void>;

  insertMediaAsset(mediaAsset: MediaAsset): Promise<MediaAsset>;
}
