import { EpisodeSnapshot } from '@domain/entities/episodeSnapshot/episodeSnapshot.entity';
import { IEpisodeRepository } from '@domain/repositories/IEpisodeSnapshot.repository';
import { AnimeId } from '@domain/value-objects/animeId.vo';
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

  async findByAnimeId(animeId: AnimeId): Promise<EpisodeSnapshot[]> {
    const results = await this.client.episodeSnapshot.findMany({
      where: { animeId: animeId.toString() },
    });

    return results.map((result) =>
      EpisodeSnapshot.reconstitute({
        ...result,
        episodeNumber: result.episodeNumber.toNumber(),
      }),
    );
  }

  async deleteByAnimeId(animeId: AnimeId): Promise<number> {
    const result = await this.client.episodeSnapshot.deleteMany({
      where: { animeId: animeId.toString() },
    });

    return result.count;
  }

  async deleteEpisode(episodeId: EpisodeId): Promise<number> {
    const result = await this.client.episodeSnapshot.deleteMany({
      where: { id: episodeId.toString() },
    });

    return result.count;
  }

  async insertManyEpisode(episode: EpisodeSnapshot[]): Promise<number> {
    if (episode.length === 0) return 0;

    const result = await this.client.episodeSnapshot.createMany({
      data: episode.map((item) => ({
        id: item.getId().toString(),
        animeId: item.getAnimeId().toString(),
        title: item.getTitle(),
        thumbnail: item.getThumbnail()?.toString(),
        updateAt: item.getUpdateAt(),
        episodeNumber: item.getEpisodeNumber(),
        duration: item.getDuration(),
      })),
      skipDuplicates: true,
    });

    return result.count;
  }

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

  async findManyByIds(episodeIds: string[]): Promise<EpisodeSnapshot[]> {
    if (episodeIds.length === 0) return [];

    const results = await this.client.episodeSnapshot.findMany({
      where: { id: { in: episodeIds } },
    });

    return results.map((item) =>
      EpisodeSnapshot.reconstitute({
        ...item,
        episodeNumber: item.episodeNumber.toNumber(),
      }),
    );
  }

  async insertEpisode(episode: EpisodeSnapshot): Promise<void> {
    await this.client.episodeSnapshot.create({
      data: {
        id: episode.getId().toString(),
        animeId: episode.getAnimeId().toString(),
        title: episode.getTitle(),
        thumbnail: episode.getThumbnail()?.toString(),
        updateAt: episode.getUpdateAt(),
        episodeNumber: episode.getEpisodeNumber(),
        duration: episode.getDuration(),
      },
    });
  }

  private get client() {
    return this.prismaTransaction.getPrismaClient(this.prismaService);
  }
}
