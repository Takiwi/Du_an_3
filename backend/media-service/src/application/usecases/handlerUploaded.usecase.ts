import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import {
  type IMediaAssetRepository,
  MEDIA_ASSET_TOKEN,
} from '@domain/repositories/IMediaAsset.repository';
import {
  type IOutboxEventRepository,
  OUTBOX_EVENT_TOKEN,
} from '@domain/repositories/IOutboxEvent.repository';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok } from 'neverthrow';
import { ApplicationErrorCode } from '../errors/application.error';
import {
  FILE_TYPE_TOKEN,
  type IFileType,
} from '@application/ports/IFileType.port';
import { type IS3, S3_TOKEN } from '@application/ports/IS3.port';
import {
  EVENT_FACTORY_TOKEN,
  type IEventFactory,
} from '@application/ports/IEventFactory.port';
import { getMediaUploadedRoutingKey } from '@packages/messaging';
import { ProcessImageUseCase } from './processImage.usecase';

@Injectable()
export class HandlerUploadedUseCase {
  constructor(
    @Inject(MEDIA_ASSET_TOKEN)
    private readonly mediaAssetRepository: IMediaAssetRepository,
    @Inject(OUTBOX_EVENT_TOKEN)
    private readonly outboxEventRepository: IOutboxEventRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
    @Inject(FILE_TYPE_TOKEN)
    private readonly fileType: IFileType,
    @Inject(S3_TOKEN) private readonly s3: IS3,
    @Inject(EVENT_FACTORY_TOKEN) private readonly eventFactory: IEventFactory,
    private readonly processImageUseCase: ProcessImageUseCase,
  ) {}

  async execute(objectKey: string) {
    // 1. find media asset
    const media = await this.mediaAssetRepository.findByObjectKey(objectKey);

    if (!media) {
      return err(
        new AppError(
          ApplicationErrorCode.MEDIA_ASSET_NOT_FOUND,
          `Media asset ${objectKey} is not found`,
        ),
      );
    }

    // idempotency
    if (media.getStatus() != 'UPLOADING') {
      return ok();
    }

    // 2. check file type by File Signature
    const objectBuffer = await this.s3.getBufferObjectKey(objectKey);

    if (objectBuffer.isErr()) {
      return err(objectBuffer.error);
    }

    const objectType = await this.fileType.getFileTypeFromBuffer(
      objectBuffer.value,
    );

    if (!objectType || objectType.mime !== media.getMimeType()) {
      // delete object
      await this.s3.deleteObject(objectKey);

      return err(
        new AppError(
          ApplicationErrorCode.INVALID_FILE_TYPE,
          objectType
            ? `Uploaded file type ${objectType.mime} does not match expected type ${media.getMimeType()}`
            : 'Uploaded file type could not be determined',
        ),
      );
    }

    // 3. check whitelist
    const formatValidation = media.isFormatInWhitelist(objectType.ext);

    if (formatValidation.isErr()) {
      // delete object
      await this.s3.deleteObject(objectKey);

      return err(formatValidation.error);
    }

    // 4. get object size
    const objectSize = await this.s3.getObjectSize(objectKey);

    if (media.getMediaType() === 'IMAGE') {
      await this.mediaAssetRepository.changeSizeAndStatusToUploaded(
        media.getId(),
        BigInt(objectSize),
      );

      const fullBufferResult = await this.s3.getFullBufferObjectKey(objectKey);
      if (fullBufferResult.isErr()) return err(fullBufferResult.error);

      return await this.processImageUseCase.execute(
        media,
        fullBufferResult.value,
      );
    }

    // 5. For VIDEO: update status to PROCESSING and emit outbox event
    const result = await this.unitOfWork.runInTransaction(async () => {
      await this.mediaAssetRepository.changeSizeAndStatusToUploaded(
        media.getId(),
        BigInt(objectSize),
      );

      await this.mediaAssetRepository.updateMediaAssetStatus(
        media.getId(),
        'PROCESSING',
      );

      // 5.1 check payload
      const event = this.eventFactory.uploadedMediaMapper(
        media.getOriginalObjectKey(),
        media.getOwnerId().toString(),
        media.getPurpose(),
        media.getMediaType(),
      );

      if (event.isErr()) return err(event.error);

      // 5.2 save event
      const eventType = getMediaUploadedRoutingKey(
        media.getMediaType(),
        media.getPurpose(),
      );

      await this.outboxEventRepository.insertOutboxEvent({
        eventType,
        aggregateType: 'MEDIA',
        aggregateId: media.getId().toString(),
        payload: event.value,
      });
    });

    if (result?.isErr()) return err(result.error);

    return ok();
  }
}
