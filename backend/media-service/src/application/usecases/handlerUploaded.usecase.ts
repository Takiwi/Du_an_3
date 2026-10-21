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
import { MEDIA_EVENT } from '@packages/messaging';
import { AppError } from '@packages/pattern';
import { err, ok } from 'neverthrow';
import { ApplicationErrorCode } from '../errors/application.error';

@Injectable()
export class HandlerUploadedUseCase {
  constructor(
    @Inject(MEDIA_ASSET_TOKEN)
    private readonly mediaAssetRepository: IMediaAssetRepository,
    @Inject(OUTBOX_EVENT_TOKEN)
    private readonly outboxEventRepository: IOutboxEventRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
  ) {}

  async execute(objectKey: string) {
    // 1. find key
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
    if (media.getStatus() == 'UPLOADED') {
      return ok();
    }

    // 2. update media asset status
    const result = await this.unitOfWork.runInTransaction(async () => {
      await this.mediaAssetRepository.changeStatusToUploaded(media.getId());

      return await this.outboxEventRepository.insertOutboxEvent({
        eventType: MEDIA_EVENT.UPLOADED,
        aggregateType: 'MEDIA',
        aggregateId: media.getId().toString(),
        payload: {
          objectKey: media.getOriginalObjectKey(),
        },
      });
    });

    if (result.isErr()) return err(result.error);

    return ok();
  }
}
