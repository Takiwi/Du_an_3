import { MediaAssetEntity } from '@domain/entities/mediaAsset.entity';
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

  async findByObjectKey(objectKey: string): Promise<MediaAssetEntity | null> {
    const result = await this.client.mediaAsset.findUnique({
      where: {
        originalObjectKey: objectKey,
      },
    });

    return result ? MediaAssetEntity.reconstitute(result) : null;
  }

  async changeStatusToUploaded(
    mediaId: MediaAssetId,
  ): Promise<Result<void, AppError>> {
    return await asyncHandlerPrismaError(async () => {
      await this.client.mediaAsset.update({
        where: {
          id: mediaId.toString(),
        },
        data: {
          status: 'UPLOADED',
        },
      });
    });
  }

  private get client() {
    return this.prismaTransaction.getPrismaClient(this.prisma);
  }
}
