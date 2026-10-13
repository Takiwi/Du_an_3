import { Episode } from '@domain/entities/episode/episode.entity';
import { IEpisodeRepository } from '@domain/repositories/IEpisode.repository';
import { AnimeId } from '@domain/value-objects/animeId.vo';
import { EpisodeId } from '@domain/value-objects/episodeId.vo';
import { STATUS } from '@generated/prisma/enums';
import { PrismaService } from '@infrastructure/database/prisma.service';
import { asyncHandlerPrismaError } from '@infrastructure/helpers/asyncHandlerPrismaError.helper';
import { PrismaTransaction } from '@infrastructure/services/prisma-transaction-context.service';
import { Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { Result } from 'neverthrow';

@Injectable()
export class EpisodeRepository implements IEpisodeRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly prismaTransaction: PrismaTransaction,
  ) {}

  async deleteEpisode(episodeId: EpisodeId): Promise<Result<void, AppError>> {
    return await asyncHandlerPrismaError(async () => {
      await this.client.episode.delete({
        where: {
          id: episodeId.toString(),
        },
      });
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

  async updateEpisode(
    episode: Episode,
    animeId: AnimeId,
  ): Promise<Result<void, AppError>> {
    return await asyncHandlerPrismaError(async () => {
      await this.client.episode.update({
        where: {
          id: episode.getId().toString(),
        },
        data: {
          title: episode.getTitle(),
          episodeNumber: episode.getEpisodeNumber(),
          duration: episode.getDuration(),
          videoMediaId: episode.getVideoMediaId(),
          animeId: animeId.toString(),
          status: episode.getStatus() as STATUS,
        },
      });
    });
  }

  async findByAnimeIdAndEpisodeNumber(
    animeId: AnimeId,
    episodeNumber: number,
  ): Promise<Result<Episode | null, AppError>> {
    return await asyncHandlerPrismaError(async () => {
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

  async insertEpisode(
    episode: Episode,
    animeId: AnimeId,
  ): Promise<Result<void, AppError>> {
    return await asyncHandlerPrismaError(async () => {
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
    });
  }

  private get client() {
    return this.prismaTransaction.getPrismaClient(this.prisma);
  }
}
