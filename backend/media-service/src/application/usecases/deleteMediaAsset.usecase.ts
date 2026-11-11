import { type IS3, S3_TOKEN } from '@application/ports/IS3.port';
import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import {
  type IMediaAssetRepository,
  MEDIA_ASSET_TOKEN,
} from '@domain/repositories/IMediaAsset.repository';
import { MediaAssetId } from '@domain/value-objects/mediaAssetId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

@Injectable()
export class DeleteMediaAssetUsecase {
  constructor(
    @Inject(MEDIA_ASSET_TOKEN)
    private readonly mediaAssetRepository: IMediaAssetRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
    @Inject(S3_TOKEN) private readonly s3: IS3,
  ) {}

  async execute(mediaAssetId: string): Promise<Result<void, AppError>> {
    // 1. check media asset
    const id = MediaAssetId.create(mediaAssetId);

    if (id.isErr()) return err(id.error);

    const mediaAsset = await this.mediaAssetRepository.findById(id.value);

    if (!mediaAsset) {
      return err(
        new AppError(
          'MEDIA_ASSET_NOT_FOUND',
          `Media asset (${mediaAssetId}) is not found`,
        ),
      );
    }

    // 2. delete asset
    await this.unitOfWork.runInTransaction(async () => {
      await this.mediaAssetRepository.deleteMediaAsset(mediaAsset.getId());

      await this.s3.deleteObject(mediaAsset.getOriginalObjectKey());
    });

    return ok();
  }
}
