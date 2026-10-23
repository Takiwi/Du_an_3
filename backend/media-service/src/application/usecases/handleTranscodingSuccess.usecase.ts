import {
  type IMediaAssetRepository,
  MEDIA_ASSET_TOKEN,
} from '@domain/repositories/IMediaAsset.repository';
import { Inject, Injectable } from '@nestjs/common';
import { handleTranscodingSuccessInput } from './usecase.contract';
import { err, ok, Result } from 'neverthrow';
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
    // 1. Update database: mimeType + status
    const mediaAssetId = MediaAssetId.reconstitute(input.data.mediaAssetId);

    const result = await this.unitOfWork.runInTransaction(async () => {
      return await this.mediaAssetRepository.updateMimeTypeAndStatus(
        mediaAssetId,
        input.data.metadata.mimeType,
      );
    });

    if (result.isErr()) return err(result.error);

    // 2. update Content-type in s3
    const objectKey = `episode/${input.data.mediaAssetId}/origin.mp4`;
    await this.s3.updateContentType(objectKey, input.data.metadata.mimeType);

    return ok();
  }
}
