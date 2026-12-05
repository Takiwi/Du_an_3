import { WatchHistory } from '@domain/entities/watchHistory/watchHistory.entity';
import {
  GetWatchHistory,
  IWatchHistoryRepository,
} from '@domain/repositories/IWatchHistory.repository';
import { EpisodeId } from '@domain/value-objects/episodeId.vo';
import { UserId } from '@domain/value-objects/userId.vo';
import { Prisma } from '@generated/prisma/client';
import { PrismaService } from '@infrastructure/database/prisma.service';
import { PrismaTransaction } from '@infrastructure/services/prisma-transaction-context.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class WatchHistoryRepository implements IWatchHistoryRepository {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly prismaTransaction: PrismaTransaction,
  ) {}

  async getAll(
    userId: UserId,
    page?: number,
    limit?: number,
  ): Promise<GetWatchHistory> {
    const where: Prisma.WatchHistoryWhereInput = {
      userId: userId.toString(),
    };

    const 
  }

  async deleteAllWatchHistory(userId: UserId): Promise<number> {
    const result = await this.client.watchHistory.deleteMany({
      where: {
        userId: userId.toString(),
      },
    });

    return result.count;
  }

  async findByUserIdAndEpisodeId(
    userId: UserId,
    episodeId: EpisodeId,
  ): Promise<WatchHistory | null> {
    const result = await this.client.watchHistory.findUnique({
      where: {
        userId_episodeId: {
          userId: userId.toString(),
          episodeId: episodeId.toString(),
        },
      },
    });

    return result ? WatchHistory.reconstitute(result) : null;
  }

  async deleteWatchHistory(
    userId: UserId,
    episodeId: EpisodeId,
  ): Promise<number> {
    const result = await this.client.watchHistory.deleteMany({
      where: {
        userId: userId.toString(),
        episodeId: episodeId.toString(),
      },
    });

    return result.count;
  }

  async hashHistory(userId: UserId, episodeId: EpisodeId): Promise<boolean> {
    const result = await this.client.watchHistory.findUnique({
      where: {
        userId_episodeId: {
          userId: userId.toString(),
          episodeId: episodeId.toString(),
        },
      },
    });

    return result ? true : false;
  }

  async insertOrUpdateWatchHistory(
    watchHistory: WatchHistory[],
  ): Promise<void> {
    await Promise.all(
      watchHistory.map((history) =>
        this.client.watchHistory.upsert({
          where: {
            userId_episodeId: {
              episodeId: history.getEpisodeId().toString(),
              userId: history.getUserId().toString(),
            },
          },
          update: {
            progressSeconds: history.getProgressSeconds(),
            completed: history.getCompleted() ? true : undefined,
            lastWatchAt: history.getLastWatchAt(),
          },
          create: {
            userId: history.getUserId().toString(),
            episodeId: history.getEpisodeId().toString(),
            progressSeconds: history.getProgressSeconds(),
            lastWatchAt: history.getLastWatchAt(),
            completed: history.getCompleted(),
          },
        }),
      ),
    );
  }

  private get client() {
    return this.prismaTransaction.getPrismaClient(this.prismaService);
  }
}
