import {
  type IMediaAssetRepository,
  MEDIA_ASSET_TOKEN,
} from '@domain/repositories/IMediaAsset.repository';
import { MediaAssetId } from '@domain/value-objects/mediaAssetId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

@Injectable()
export class UpdateMediaAssetUseCase {
  constructor(
    @Inject(MEDIA_ASSET_TOKEN)
    private readonly mediaAssetRepository: IMediaAssetRepository,
  ) {}

  async execute(mediaAssetId: string): Promise<Result<void, AppError>> {
    // 1. check id
    const id = MediaAssetId.create(mediaAssetId);

    if (id.isErr()) return err(id.error);

    // 2. check media asset
    const mediaAsset = await this.mediaAssetRepository.findById(id.value);

    if (!mediaAsset) {
      return err(
        new AppError(
          'MEDIA_ASSET_NOT_FOUND',
          `Media asset (${mediaAssetId}) is not found`,
        ),
      );
    }

    // 3. update media asset

    return ok();
  }
}
