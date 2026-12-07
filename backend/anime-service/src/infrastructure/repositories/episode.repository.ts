import { Episode } from '@domain/entities/episode/episode.entity';
import {
  ConfirmEpisodeOutput,
  EpisodeListOutput,
  IEpisodeRepository,
} from '@domain/repositories/IEpisode.repository';
import { AnimeId } from '@domain/value-objects/animeId.vo';
import { EpisodeId } from '@domain/value-objects/episodeId.vo';
import { Prisma } from '@generated/prisma/client';
import { STATUS } from '@generated/prisma/enums';
import { PrismaService } from '@infrastructure/database/prisma.service';
import { PrismaTransaction } from '@infrastructure/services/prisma-transaction-context.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class EpisodeRepository implements IEpisodeRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly prismaTransaction: PrismaTransaction,
  ) {}

  async confirmEpisode(
    episodeIds: EpisodeId[],
  ): Promise<ConfirmEpisodeOutput[]> {
    if (episodeIds.length === 0) return [];

    const results = await this.client.episode.findMany({
      where: {
        id: { in: episodeIds.map((id) => id.toString()) },
        status: STATUS.READY,
      },
    });

    return results.map(({ updateAt, ...rawEpisode }) => ({
      animeId: rawEpisode.animeId,
      episode: Episode.reconstitute({
        ...rawEpisode,
        episodeNumber: rawEpisode.episodeNumber.toNumber(),
      }),
      updateAt,
    }));
  }

  async getEpisodeList(
    animeId: string,
    limit: number,
    page: number,
  ): Promise<EpisodeListOutput> {
    const where: Prisma.EpisodeWhereInput = {
      animeId,
      status: STATUS.READY,
    };
    const orderBy: Prisma.EpisodeOrderByWithRelationInput = {
      episodeNumber: 'asc',
    };
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      this.client.episode.findMany({ where, orderBy, skip, take: limit }),
      this.client.episode.count({ where }),
    ]);

    return {
      items: items.map((item) =>
        Episode.reconstitute({
          ...item,
          episodeNumber: item.episodeNumber.toNumber(),
        }),
      ),
      total,
    };
  }

  async countEpisodeByAnimeId(animeId: AnimeId): Promise<number> {
    return await this.client.episode.count({
      where: { animeId: animeId.toString() },
    });
  }

  async findByVideoMediaId(videoMediaId: string): Promise<Episode | null> {
    const result = await this.client.episode.findUnique({
      where: { videoMediaId },
    });

    return result
      ? Episode.reconstitute({
          ...result,
          episodeNumber: result.episodeNumber.toNumber(),
        })
      : null;
  }

  async updateEpisodeStatusAndDuration(episode: Episode): Promise<void> {
    await this.client.episode.update({
      where: { id: episode.getId().toString() },
      data: {
        status: episode.getStatus() as STATUS,
        duration: episode.getDuration(),
      },
    });
  }

  async deleteEpisode(episodeId: EpisodeId): Promise<void> {
    await this.client.episode.delete({
      where: {
        id: episodeId.toString(),
      },
    });
  }

  async last(animeId: AnimeId): Promise<number | null> {
    const last = await this.client.episode.findFirst({
      where: { animeId: animeId.toString() },
      orderBy: { episodeNumber: 'desc' },
      select: { episodeNumber: true },
    });

    return last ? last.episodeNumber.toNumber() : null;
  }

  async updateEpisode(episode: Episode): Promise<void> {
    await this.client.episode.update({
      where: {
        id: episode.getId().toString(),
      },
      data: {
        title: episode.getTitle(),
        episodeNumber: episode.getEpisodeNumber(),
        duration: episode.getDuration(),
        videoMediaId: episode.getVideoMediaId(),
        status: episode.getStatus() as STATUS,
        thumbnail: episode.getThumbnail(),
      },
    });
  }

  async findByAnimeIdAndEpisodeNumber(
    animeId: AnimeId,
    episodeNumber: number,
  ): Promise<Episode | null> {
    const result = await this.client.episode.findUnique({
      where: {
        animeId_episodeNumber: { animeId: animeId.toString(), episodeNumber },
      },
    });

    if (!result) return null;

    return Episode.reconstitute({
      ...result,
      episodeNumber: result.episodeNumber.toNumber(),
      videoMediaId: result.videoMediaId,
    });
  }

  async findById(episodeId: EpisodeId): Promise<Episode | null> {
    const result = await this.client.episode.findUnique({
      where: { id: episodeId.toString() },
    });

    return result
      ? Episode.reconstitute({
          ...result,
          episodeNumber: result.episodeNumber.toNumber(),
        })
      : null;
  }

  async insertEpisode(episode: Episode, animeId: AnimeId): Promise<void> {
    await this.client.episode.create({
      data: {
        id: episode.getId().toString(),
        title: episode.getTitle(),
        episodeNumber: episode.getEpisodeNumber(),
        duration: episode.getDuration(),
        animeId: animeId.toString(),
        status: episode.getStatus() as STATUS,
        thumbnail: episode.getThumbnail(),
      },
    });
  }

  private get client() {
    return this.prismaTransaction.getPrismaClient(this.prisma);
  }
}
