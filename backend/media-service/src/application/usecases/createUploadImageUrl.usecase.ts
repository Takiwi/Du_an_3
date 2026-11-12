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
import { Inject, Injectable } from '@nestjs/common';
import { CreateUploadUrlRequest } from '@packages/grpc';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

@Injectable()
export class CreateUploadImageUrlUseCase {
  constructor(
    @Inject(MEDIA_ASSET_TOKEN)
    private readonly mediaAssetRepository: IMediaAssetRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
    @Inject(S3_TOKEN) private readonly s3: IS3,
  ) {}

  async execute(
    input: CreateUploadUrlRequest,
  ): Promise<Result<string, AppError>> {
    // 1. create entity
    const media = MediaAsset.createDefaultMediaAsset(
      input.mediaType,
      input.purpose,
      input.mimeType,
      input.ownerId,
    );

    if (media.isErr()) return err(media.error);

    // 2. save media assets
    const result = await this.unitOfWork.runInTransaction(async () => {
      return await this.mediaAssetRepository.insertMediaAsset(media.value);
    });

    // 3. get url
    const uploadUrl = await this.s3.createUploadImageUrl(
      result.getOriginalObjectKey(),
      result.getMimeType(),
    );

    return ok(uploadUrl);
  }
}
