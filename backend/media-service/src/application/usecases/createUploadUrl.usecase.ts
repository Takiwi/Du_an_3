import {
  type CreateUploadUrlOutput,
  type IS3,
  S3_TOKEN,
} from '@application/ports/IS3.port';
import { MediaAsset } from '@domain/entities/mediaAsset.entity';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import { CreateUploadUrlInput } from './usecase.contract';
import {
  type IMediaAssetRepository,
  MEDIA_ASSET_TOKEN,
} from '@domain/repositories/IMediaAsset.repository';
import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';

@Injectable()
export class CreateUploadUrlUseCase {
  constructor(
    @Inject(MEDIA_ASSET_TOKEN)
    private readonly mediaAssetRepository: IMediaAssetRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
    @Inject(S3_TOKEN)
    private readonly s3: IS3,
  ) {}

  async execute(
    dto: CreateUploadUrlInput,
  ): Promise<Result<CreateUploadUrlOutput, AppError>> {
    // 1. create entity
    const media = MediaAsset.createDefaultMediaAsset(
      dto.contentType,
      dto.purpose,
      dto.mimeType,
    );

    if (media.isErr()) return err(media.error);

    // 2. save media asset
    const mediaAsset = await this.unitOfWork.runInTransaction(async () => {
      return this.mediaAssetRepository.insertMediaAsset(media.value);
    });

    if (mediaAsset.isErr()) return err(mediaAsset.error);

    // 3. get url
    const result = await this.s3.createUrl(
      mediaAsset.value.getOriginalObjectKey(),
      mediaAsset.value.getMimeType(),
    );

    return ok(result);
  }
}
