import { MediaAsset } from '@domain/entities/mediaAsset.entity';
import { IMediaAssetRepository } from '@domain/repositories/IMediaAsset.repository';
import { MediaAssetId } from '@domain/value-objects/mediaAssetId.vo';
import { PrismaService } from '@infrastructure/database/prisma.database';
import { asyncHandlerPrismaError } from '@infrastructure/helpers/asyncHandlerPrismaError.helper';
import { PrismaTransaction } from '@infrastructure/services/prisma-transaction-context.service';
import { Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { Result } from 'neverthrow';

@Injectable()
export class MediaAssetRepository implements IMediaAssetRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly prismaTransaction: PrismaTransaction,
  ) {}

  async updateMimeTypeAndStatus(
    mediaAssetId: MediaAssetId,
    mimeType: string,
  ): Promise<Result<void, AppError>> {
    return await asyncHandlerPrismaError(async () => {
      await this.client.mediaAsset.update({
        where: { id: mediaAssetId.toString() },
        data: {
          mimeType,
          status: 'READY',
        },
      });
    });
  }

  async findById(mediaAssetId: MediaAssetId): Promise<MediaAsset | null> {
    const result = await this.client.mediaAsset.findUnique({
      where: {
        id: mediaAssetId.toString(),
      },
    });

    return result ? MediaAsset.reconstitute(result) : null;
  }

  async insertMediaAsset(
    mediaAsset: MediaAsset,
  ): Promise<Result<MediaAsset, AppError>> {
    return await asyncHandlerPrismaError(async () => {
      const result = await this.client.mediaAsset.create({
        data: {
          id: mediaAsset.getId().toString(),
          mimeType: mediaAsset.getMimeType(),
          originalObjectKey: mediaAsset.getOriginalObjectKey(),
          mediaType: mediaAsset.getMediaType(),
          purpose: mediaAsset.getPurpose(),
          status: mediaAsset.getStatus(),
        },
      });

      return MediaAsset.reconstitute(result);
    });
  }

  async findByObjectKey(objectKey: string): Promise<MediaAsset | null> {
    const result = await this.client.mediaAsset.findUnique({
      where: {
        originalObjectKey: objectKey,
      },
    });

    return result ? MediaAsset.reconstitute(result) : null;
  }

  async changeSizeAndStatusToUploaded(
    mediaId: MediaAssetId,
    size: bigint,
  ): Promise<Result<void, AppError>> {
    return await asyncHandlerPrismaError(async () => {
      await this.client.mediaAsset.update({
        where: {
          id: mediaId.toString(),
        },
        data: {
          status: 'UPLOADED',
          size,
        },
      });
    });
  }

  private get client() {
    return this.prismaTransaction.getPrismaClient(this.prisma);
  }
}
