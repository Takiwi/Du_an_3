import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import {
  type IMediaAssetRepository,
  MEDIA_ASSET_TOKEN,
} from '@domain/repositories/IMediaAsset.repository';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok } from 'neverthrow';

@Injectable()
export class HandlerUploadedUseCase {
  constructor(
    @Inject(MEDIA_ASSET_TOKEN)
    private readonly mediaAssetRepository: IMediaAssetRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
  ) {}

  async execute(objectKey: string) {
    const media = await this.mediaAssetRepository.findByObjectKey(objectKey);

    if (!media) {
      return err(
        new AppError(
          'MEDIA_ASSET_NOT_FOUND',
          `Media asset ${objectKey} is not found`,
        ),
      );
    }

    if (media.getStatus() == 'PROCESSING') {
      return ok();
    }

    const result = await this.unitOfWork.runInTransaction(async () => {
      return await this.mediaAssetRepository.changeStatusToUploaded(media);
    });

    if (result.isErr()) return err(result.error);

    return ok();
  }
}
