import {
  type IMediaAssetRepository,
  MEDIA_ASSET_TOKEN,
} from '@domain/repositories/IMediaAsset.repository';
import { Inject, Injectable } from '@nestjs/common';
import { handleTranscodingSuccessInput } from './usecase.contract';
import { ok, Result } from 'neverthrow';
import { AppError } from '@packages/pattern';
import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import { MediaAssetId } from '@domain/value-objects/mediaAssetId.vo';
import { type IS3, S3_TOKEN } from '@application/ports/IS3.port';

@Injectable()
export class HandleTranscodingSuccessUseCase {
  constructor(
    @Inject(MEDIA_ASSET_TOKEN)
    private readonly mediaAssetRepository: IMediaAssetRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
    @Inject(S3_TOKEN) private readonly s3: IS3,
  ) {}

  async execute(
    input: handleTranscodingSuccessInput,
  ): Promise<Result<void, AppError>> {
    const mediaAssetId = MediaAssetId.reconstitute(input.data.mediaAssetId);

    const currentAsset = await this.mediaAssetRepository.findById(mediaAssetId);

    // 1. Check if there is an old active video asset to clean up (Video update scenario)
    const oldAsset = currentAsset
      ? await this.mediaAssetRepository.findActiveAssetByOwnerAndPurpose(
          currentAsset.getOwnerId(),
          currentAsset.getPurpose(),
          currentAsset.getId(),
        )
      : null;

    // 2. Update database: new video status -> READY, old video status -> DELETING
    await this.unitOfWork.runInTransaction(async () => {
      await this.mediaAssetRepository.updateMimeTypeAndStatus(
        mediaAssetId,
        input.data.metadata.mimeType,
      );

      if (oldAsset) {
        await this.mediaAssetRepository.updateMediaAssetStatus(
          oldAsset.getId(),
          'DELETING',
        );
      }
    });

    // 3. Update Content-type in s3 for the new video
    const objectKey = `videos/episode/${input.data.mediaAssetId}/origin.mp4`;
    await this.s3.updateContentType(objectKey, input.data.metadata.mimeType);

    return ok();
  }
}
