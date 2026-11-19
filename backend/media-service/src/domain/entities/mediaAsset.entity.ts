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
import { OwnerId } from '@domain/value-objects/ownerId.vo';

export class MediaAsset {
  private readonly ALLOWED_IMAGE_FORMATS = [
    'jpg',
    'jpeg',
    'png',
    'webp',
    'gif',
  ];
  private readonly ALLOWED_VIDEO_FORMATS = ['mp4', 'mov', 'webm'];

  private static readonly EXT_TO_MIME: Record<string, string> = {
    mp4: 'video/mp4',
    mov: 'video/quicktime',
    webm: 'video/webm',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    webp: 'image/webp',
    gif: 'image/gif',
  };

  private static readonly MIME_TO_EXT: Record<string, string> = {
    'video/mp4': 'mp4',
    'video/quicktime': 'mov',
    'video/webm': 'webm',
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
  };

  private static readonly ALLOWED_VIDEO_MIMETYPES = [
    'video/mp4',
    'video/quicktime',
    'video/webm',
  ];

  private static readonly ALLOWED_IMAGE_MIMETYPES = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
  ];

  private readonly id: MediaAssetId;
  private mediaType: MediaType;
  private purpose: Purpose;
  private status: Status;
  private originalObjectKey: string;
  private mimeType: string;
  private ownerId: OwnerId;

  private constructor(
    id: MediaAssetId,
    mediaType: MediaType,
    purpose: Purpose,
    status: Status,
    originalObjectKey: string,
    mimeType: string,
    ownerId: OwnerId,
  ) {
    this.id = id;
    this.mediaType = mediaType;
    this.purpose = purpose;
    this.status = status;
    this.originalObjectKey = originalObjectKey;
    this.mimeType = mimeType;
    this.ownerId = ownerId;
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
      ![
        'UPLOADED',
        'UPLOADING',
        'PROCESSING',
        'READY',
        'FAILED',
        'DELETING',
      ].includes(props.status)
    ) {
      return err(
        new AppError(
          DomainErrorCode.INVALID_STATUS,
          `Status ${props.status} is invalid`,
        ),
      );
    }

    // Validate mimeType against whitelist
    const allowedMimes =
      props.mediaType === 'VIDEO'
        ? this.ALLOWED_VIDEO_MIMETYPES
        : this.ALLOWED_IMAGE_MIMETYPES;

    if (!allowedMimes.includes(props.mimeType)) {
      return err(
        new AppError(
          DomainErrorCode.INVALID_FILE_FORMAT,
          `MIME type ${props.mimeType} is not allowed for ${props.mediaType}`,
        ),
      );
    }

    // check ownerId
    const ownerId = OwnerId.create(props.ownerId);

    if (ownerId.isErr()) return err(ownerId.error);

    const id = props.id
      ? MediaAssetId.create(props.id)
      : MediaAssetId.createId();

    if (id instanceof MediaAssetId) {
      const originalObjectKey =
        props.mediaType === 'VIDEO'
          ? `videos/episode/${id.toString()}/origin.mp4`
          : `images/${props.purpose.toLowerCase()}/${id.toString()}/origin.${this.MIME_TO_EXT[props.mimeType] ?? 'jpg'}`;

      return ok(
        new MediaAsset(
          id,
          props.mediaType as MediaType,
          props.purpose as Purpose,
          props.status as Status,
          originalObjectKey,
          props.mimeType,
          ownerId.value,
        ),
      );
    }

    if (id.isErr()) return err(id.error);

    const originalObjectKey =
      props.mediaType === 'VIDEO'
        ? `videos/episode/${id.value.toString()}/origin.mp4`
        : `images/${props.purpose.toLowerCase()}/${id.value.toString()}/origin.${this.MIME_TO_EXT[props.mimeType] ?? 'jpg'}`;

    return ok(
      new MediaAsset(
        id.value,
        props.mediaType as MediaType,
        props.purpose as Purpose,
        props.status as Status,
        originalObjectKey,
        props.mimeType,
        ownerId.value,
      ),
    );
  }

  static reconstitute(props: PureMediaAsset) {
    const id = MediaAssetId.reconstitute(props.id);
    const ownerId = OwnerId.reconstitute(props.ownerId);

    return new MediaAsset(
      id,
      props.mediaType as MediaType,
      props.purpose as Purpose,
      props.status as Status,
      props.originalObjectKey,
      props.mimeType,
      ownerId,
    );
  }

  static videoMediaAsset(mimeType: string, ownerId: string) {
    return this.create({
      mediaType: 'VIDEO',
      purpose: 'EPISODE_VIDEO',
      mimeType,
      status: 'UPLOADING',
      ownerId,
    });
  }

  static imageMediaAsset(purpose: string, mimeType: string, ownerId: string) {
    return this.create({
      mediaType: 'IMAGE',
      purpose,
      mimeType,
      status: 'UPLOADING',
      ownerId,
    });
  }

  static createDefaultMediaAsset(
    mediaType: string,
    purpose: string,
    mimeType: string,
    ownerId: string,
  ) {
    if (!['IMAGE', 'VIDEO'].includes(mediaType)) {
      return err(
        new AppError(
          DomainErrorCode.INVALID_MEDIA_TYPE,
          `Media type ${mediaType} is invalid`,
        ),
      );
    }

    if (mediaType === 'VIDEO') {
      return this.videoMediaAsset(mimeType, ownerId);
    }

    return this.imageMediaAsset(purpose, mimeType, ownerId);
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
      ![
        'UPLOADED',
        'UPLOADING',
        'PROCESSING',
        'READY',
        'FAILED',
        'DELETING',
      ].includes(mediaAsset.status)
    ) {
      this.status = mediaAsset.status as Status;
    }

    return ok(Object.assign(this, mediaAsset));
  }

  isFormatInWhitelist(format: string) {
    const allowedFormats =
      this.mediaType === 'IMAGE'
        ? this.ALLOWED_IMAGE_FORMATS
        : this.ALLOWED_VIDEO_FORMATS;

    if (!allowedFormats.includes(format.toLowerCase())) {
      return err(
        new AppError(
          DomainErrorCode.INVALID_FILE_FORMAT,
          `File format ${format} is not supported for ${this.mediaType}`,
        ),
      );
    }

    return ok(true);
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

  getOwnerId() {
    return this.ownerId;
  }
}
