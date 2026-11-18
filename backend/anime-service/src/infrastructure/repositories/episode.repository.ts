import { Episode } from '@domain/entities/episode/episode.entity';
import { IEpisodeRepository } from '@domain/repositories/IEpisode.repository';
import { AnimeId } from '@domain/value-objects/animeId.vo';
import { EpisodeId } from '@domain/value-objects/episodeId.vo';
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
      },
    });
  }

  private get client() {
    return this.prismaTransaction.getPrismaClient(this.prisma);
  }
}
