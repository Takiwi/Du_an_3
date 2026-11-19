import {
  EVENT_FACTORY_TOKEN,
  type IEventFactory,
} from '@application/ports/IEventFactory.port';
import {
  IMAGE_PROCESSOR,
  type IImageProcessor,
} from '@application/ports/IImageProcessor.port';
import { type IS3, S3_TOKEN } from '@application/ports/IS3.port';
import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import { MediaAsset } from '@domain/entities/mediaAsset.entity';
import {
  type IMediaAssetRepository,
  MEDIA_ASSET_TOKEN,
} from '@domain/repositories/IMediaAsset.repository';
import {
  type IOutboxEventRepository,
  OUTBOX_EVENT_TOKEN,
} from '@domain/repositories/IOutboxEvent.repository';
import { Inject, Injectable } from '@nestjs/common';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';
import { getMediaUploadedRoutingKey } from '@packages/messaging';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

@Injectable()
export class ProcessImageUseCase {
  constructor(
    @Inject(MEDIA_ASSET_TOKEN)
    private readonly mediaAssetRepository: IMediaAssetRepository,
    @Inject(OUTBOX_EVENT_TOKEN)
    private readonly outboxEventRepository: IOutboxEventRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
    @Inject(S3_TOKEN) private readonly s3: IS3,
    @Inject(IMAGE_PROCESSOR)
    private readonly imageProcessor: IImageProcessor,
    @Inject(EVENT_FACTORY_TOKEN)
    private readonly eventFactory: IEventFactory,
    @Inject(LOGGER_TOKEN) private readonly logger: ILogger,
  ) {}

  async execute(
    media: MediaAsset,
    imageBuffer: Buffer,
  ): Promise<Result<void, AppError>> {
    this.logger.info('Start processing image', {
      mediaAssetId: media.getId().toString(),
      purpose: media.getPurpose(),
    });

    // 1. Update status to PROCESSING
    await this.mediaAssetRepository.updateMediaAssetStatus(
      media.getId(),
      'PROCESSING',
    );

    // 2. Validate dimensions
    const validation =
      await this.imageProcessor.validateWidthAndHeight(imageBuffer);

    if (validation.isErr()) {
      await this.mediaAssetRepository.updateMediaAssetStatus(
        media.getId(),
        'FAILED',
      );
      return err(validation.error);
    }

    // 3. Generate image variants (webp, sizes)
    const variantsResult = await this.imageProcessor.generateVariants(
      imageBuffer,
      media.getPurpose(),
    );

    if (variantsResult.isErr()) {
      await this.mediaAssetRepository.updateMediaAssetStatus(
        media.getId(),
        'FAILED',
      );
      return err(variantsResult.error);
    }

    // 4. Upload variants to S3
    const baseKey = media
      .getOriginalObjectKey()
      .substring(0, media.getOriginalObjectKey().lastIndexOf('/'));

    for (const variant of variantsResult.value) {
      const variantKey = `${baseKey}/${variant.name}${variant.extension}`;
      await this.s3.uploadBuffer(
        variantKey,
        variant.buffer,
        variant.contentType,
      );
    }

    // 5. Check if there is an active old asset to clean up (Image update scenario)
    const oldAsset =
      await this.mediaAssetRepository.findActiveAssetByOwnerAndPurpose(
        media.getOwnerId(),
        media.getPurpose(),
        media.getId(),
      );

    // 6. DB transaction:
    // - mark new asset READY
    // - if oldAsset exists, mark it DELETING
    // - save outbox event
    const result = await this.unitOfWork.runInTransaction(async () => {
      await this.mediaAssetRepository.updateMediaAssetStatus(
        media.getId(),
        'READY',
      );

      if (oldAsset) {
        await this.mediaAssetRepository.updateMediaAssetStatus(
          oldAsset.getId(),
          'DELETING',
        );
      }

      // Event mapping
      const event = this.eventFactory.uploadedMediaMapper(
        media.getOriginalObjectKey(),
        media.getOwnerId().toString(),
        media.getPurpose(),
        media.getMediaType(),
      );

      if (event.isErr()) return err(event.error);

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

    this.logger.info('Image processing completed successfully', {
      mediaAssetId: media.getId().toString(),
    });

    return ok();
  }
}
