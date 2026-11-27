import { EpisodeSnapshot } from '@domain/entities/episodeSnapshot/episodeSnapshot.entity';
import { IEpisodeRepository } from '@domain/repositories/IEpisodeSnapshot.repository';
import { EpisodeId } from '@domain/value-objects/episodeId.vo';
import { PrismaService } from '@infrastructure/database/prisma.service';
import { PrismaTransaction } from '@infrastructure/services/prisma-transaction-context.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class EpisodeSnapshotRepository implements IEpisodeRepository {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly prismaTransaction: PrismaTransaction,
  ) {}

  async findById(episodeId: EpisodeId): Promise<EpisodeSnapshot | null> {
    const result = await this.client.episodeSnapshot.findUnique({
      where: { id: episodeId.toString() },
    });

    return result
      ? EpisodeSnapshot.reconstitute({
          ...result,
          episodeNumber: result.episodeNumber.toNumber(),
        })
      : null;
  }

  async insertEpisode(episode: EpisodeSnapshot): Promise<void> {
    await this.client.episodeSnapshot.create({
      data: {
        id: episode.getId().toString(),
        title: episode.getTitle(),
        thumbnail: episode.getThumbnail()?.toString(),
        updateAt: episode.getUpdateAt(),
        episodeNumber: episode.getEpisodeNumber(),
      },
    });
  }

  private get client() {
    return this.prismaTransaction.getPrismaClient(this.prismaService);
  }
}
