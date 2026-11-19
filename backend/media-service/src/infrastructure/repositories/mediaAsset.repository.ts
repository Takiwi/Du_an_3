import { Status } from '@domain/entities/mediaAsset.contract';
import { MediaAsset } from '@domain/entities/mediaAsset.entity';
import { IMediaAssetRepository } from '@domain/repositories/IMediaAsset.repository';
import { MediaAssetId } from '@domain/value-objects/mediaAssetId.vo';
import { OwnerId } from '@domain/value-objects/ownerId.vo';
import { PURPOSE, STATUS } from '@generated/prisma/enums';
import { PrismaService } from '@infrastructure/database/prisma.database';
import { PrismaTransaction } from '@infrastructure/services/prisma-transaction-context.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class MediaAssetRepository implements IMediaAssetRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly prismaTransaction: PrismaTransaction,
  ) {}

  async findByOwnerIdAndPurposeAndStatus(
    ownerId: OwnerId,
    purpose: string,
    status: string,
  ): Promise<MediaAsset | null> {
    const result = await this.client.mediaAsset.findFirst({
      where: {
        ownerId: ownerId.toString(),
        purpose: purpose as PURPOSE,
        status: status as STATUS,
      },
    });

    return result ? MediaAsset.reconstitute(result) : null;
  }

  async findActiveAssetByOwnerAndPurpose(
    ownerId: OwnerId,
    purpose: string,
    excludeId?: MediaAssetId,
  ): Promise<MediaAsset | null> {
    const result = await this.client.mediaAsset.findFirst({
      where: {
        ownerId: ownerId.toString(),
        purpose: purpose as PURPOSE,
        status: 'READY',
        ...(excludeId ? { id: { not: excludeId.toString() } } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });

    return result ? MediaAsset.reconstitute(result) : null;
  }

  async updateMediaAssetStatus(
    mediaAssetId: MediaAssetId,
    status: Status,
  ): Promise<void> {
    await this.client.mediaAsset.update({
      where: { id: mediaAssetId.toString() },
      data: { status },
    });
  }

  async deleteMediaAsset(mediaAssetId: MediaAssetId): Promise<void> {
    await this.client.mediaAsset.delete({
      where: { id: mediaAssetId.toString() },
    });
  }

  async updateMimeTypeAndStatus(
    mediaAssetId: MediaAssetId,
    mimeType: string,
  ): Promise<void> {
    await this.client.mediaAsset.update({
      where: { id: mediaAssetId.toString() },
      data: {
        mimeType,
        status: 'READY',
      },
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

  async insertMediaAsset(mediaAsset: MediaAsset): Promise<MediaAsset> {
    const result = await this.client.mediaAsset.create({
      data: {
        id: mediaAsset.getId().toString(),
        mimeType: mediaAsset.getMimeType(),
        originalObjectKey: mediaAsset.getOriginalObjectKey(),
        mediaType: mediaAsset.getMediaType(),
        purpose: mediaAsset.getPurpose(),
        status: mediaAsset.getStatus(),
        ownerId: mediaAsset.getOwnerId().toString(),
      },
    });

    return MediaAsset.reconstitute(result);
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
  ): Promise<void> {
    await this.client.mediaAsset.update({
      where: {
        id: mediaId.toString(),
      },
      data: {
        status: 'UPLOADED',
        size,
      },
    });
  }

  private get client() {
    return this.prismaTransaction.getPrismaClient(this.prisma);
  }
}
