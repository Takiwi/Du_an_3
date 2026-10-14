import { MediaAssetEntity } from '@domain/entities/mediaAsset.entity';
import { AppError } from '@packages/pattern';
import { Result } from 'neverthrow';

export const MEDIA_ASSET_TOKEN = 'IMediaAssetRepository';

export interface IMediaAssetRepository {
  findByObjectKey(objectKey: string): Promise<MediaAssetEntity | null>;

  changeStatusToUploaded(
    media: MediaAssetEntity,
  ): Promise<Result<void, AppError>>;
}
