import { err, ok, Result } from 'neverthrow';
import { MediaAssetId } from '../value-objects/mediaAssetId.vo';
import {
  BaseMediaAsset,
  MediaType,
  PureMediaAsset,
  Purpose,
  Status,
  UpdateMediaAssetProps,
} from './mediaAsset.contract';
import { AppError } from '@packages/pattern';
import { DomainErrorCode } from '../errors/domain.error';

export class MediaAsset {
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

  static create(props: BaseMediaAsset): Result<MediaAsset, AppError> {
    if (!['IMAGE', 'VIDEO'].includes(props.mediaType)) {
      return err(
        new AppError(
          DomainErrorCode.INVALID_MEDIA_TYPE,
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
        new AppError(
          DomainErrorCode.INVALID_PURPOSE,
          `Purpose ${props.purpose} is invalid`,
        ),
      );
    }

    if (
      !['UPLOADED', 'UPLOADING', 'PROCESSING', 'READY', 'FAILED'].includes(
        props.status,
      )
    ) {
      return err(
        new AppError(
          DomainErrorCode.INVALID_STATUS,
          `Status ${props.status} is invalid`,
        ),
      );
    }

    const id = MediaAssetId.createId();
    const originalObjectKey = `episode/${id.toString()}/origin.mp4`;

    return ok(
      new MediaAsset(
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

    return new MediaAsset(
      id,
      props.mediaType as MediaType,
      props.purpose as Purpose,
      props.status as Status,
      props.originalObjectKey,
      props.mimeType,
    );
  }

  static videoMediaAsset() {
    return this.create({
      mediaType: 'VIDEO',
      purpose: 'EPISODE_VIDEO',
      mimeType: 'video/mp4',
      status: 'UPLOADING',
    });
  }

  static imageMediaAsset(purpose: string) {
    return this.create({
      mediaType: 'IMAGE',
      purpose,
      mimeType: 'image/png',
      status: 'UPLOADING',
    });
  }

  static createDefaultMediaAsset(contentType: string, purpose: string) {
    if (contentType === 'VIDEO') {
      return this.videoMediaAsset();
    }

    return this.imageMediaAsset(purpose);
  }

  update(mediaAsset: UpdateMediaAssetProps): Result<MediaAsset, AppError> {
    if (
      mediaAsset.mediaType &&
      !['IMAGE', 'VIDEO'].includes(mediaAsset.mediaType)
    ) {
      this.mediaType = mediaAsset.mediaType as MediaType;
    }

    if (
      mediaAsset.purpose &&
      !['AVATAR', 'POSTER', 'BANNER', 'EPISODE_VIDEO', 'THUMBNAIL'].includes(
        mediaAsset.purpose,
      )
    ) {
      this.purpose = mediaAsset.purpose as Purpose;
    }

    if (
      mediaAsset.status &&
      !['UPLOADED', 'UPLOADING', 'PROCESSING', 'READY', 'FAILED'].includes(
        mediaAsset.status,
      )
    ) {
      this.status = mediaAsset.status as Status;
    }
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
