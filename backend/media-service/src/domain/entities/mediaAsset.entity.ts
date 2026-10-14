import { err, ok, Result } from 'neverthrow';
import { MediaAssetId } from '../value-objects/mediaAssetId.vo';
import {
  BaseMediaAsset,
  MediaType,
  PureMediaAsset,
  Purpose,
  Status,
} from './mediaAsset.contract';
import { AppError } from '@packages/pattern';

export class MediaAssetEntity {
  private readonly id: MediaAssetId;
  private mediaType: MediaType;
  private purpose: Purpose;
  private status: Status;
  private originalObjectKey: string;
  private mimeType: string;

  private constructor(
    id: MediaAssetId,
    mediaType: MediaType,
    purpose: Purpose,
    status: Status,
    originalObjectKey: string,
    mimeType: string,
  ) {
    this.id = id;
    this.mediaType = mediaType;
    this.purpose = purpose;
    this.status = status;
    this.originalObjectKey = originalObjectKey;
    this.mimeType = mimeType;
  }

  static create(props: BaseMediaAsset): Result<MediaAssetEntity, AppError> {
    if (!['IMAGE', 'VIDEO'].includes(props.mediaType)) {
      return err(
        new AppError(
          'INVALID_MEDIA_TYPE',
          `Media type ${props.mediaType} is invalid`,
        ),
      );
    }

    if (
      !['AVATAR', 'POSTER', 'BANNER', 'EPISODE_VIDEO', 'THUMBNAIL'].includes(
        props.purpose,
      )
    ) {
      return err(
        new AppError('INVALID_PURPOSE', `Purpose ${props.purpose} is invalid`),
      );
    }

    if (
      !['UPLOADED', 'UPLOADING', 'PROCESSING', 'READY', 'FAILED'].includes(
        props.status,
      )
    ) {
      return err(
        new AppError('INVALID_STATUS', `Status ${props.status} is invalid`),
      );
    }

    const id = MediaAssetId.createId();
    const originalObjectKey = `episode/${id.toString()}/origin.mp4`;

    return ok(
      new MediaAssetEntity(
        id,
        props.mediaType as MediaType,
        props.purpose as Purpose,
        props.status as Status,
        originalObjectKey,
        props.mimeType,
      ),
    );
  }

  static reconstitute(props: PureMediaAsset) {
    const id = MediaAssetId.reconstitute(props.id);

    return new MediaAssetEntity(
      id,
      props.mediaType as MediaType,
      props.purpose as Purpose,
      props.status as Status,
      props.originalObjectKey,
      props.mimeType,
    );
  }

  getId() {
    return this.id;
  }

  getMediaType() {
    return this.mediaType;
  }

  getPurpose() {
    return this.purpose;
  }

  getStatus() {
    return this.status;
  }

  getOriginalObjectKey() {
    return this.originalObjectKey;
  }

  getMimeType() {
    return this.mimeType;
  }
}
