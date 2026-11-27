import { WatchHistory } from '@domain/entities/watchHistory/watchHistory.entity';
import { IWatchHistoryRepository } from '@domain/repositories/IWatchHistory.repository';
import { EpisodeId } from '@domain/value-objects/episodeId.vo';
import { UserId } from '@domain/value-objects/userId.vo';
import { PrismaService } from '@infrastructure/database/prisma.service';
import { PrismaTransaction } from '@infrastructure/services/prisma-transaction-context.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class WatchHistoryRepository implements IWatchHistoryRepository {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly prismaTransaction: PrismaTransaction,
  ) {}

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

  async insertOrUpdateWatchHistory(watchHistory: WatchHistory): Promise<void> {
    await this.client.watchHistory.upsert({
      where: {
        userId_episodeId: {
          episodeId: watchHistory.getEpisodeId().toString(),
          userId: watchHistory.getUserId().toString(),
        },
      },
      update: {
        processSeconds: watchHistory.getProcessSeconds(),
        durationSeconds: watchHistory.getDurationSeconds(),
        completed: watchHistory.getCompleted(),
        lastWatchAt: watchHistory.getLastWatchAt(),
      },
      create: {
        id: watchHistory.getId().toString(),
        userId: watchHistory.getUserId().toString(),
        episodeId: watchHistory.getEpisodeId().toString(),
        durationSeconds: watchHistory.getDurationSeconds(),
        processSeconds: watchHistory.getProcessSeconds(),
        lastWatchAt: watchHistory.getLastWatchAt(),
        completed: watchHistory.getCompleted(),
      },
    });
  }

  private get client() {
    return this.prismaTransaction.getPrismaClient(this.prismaService);
  }
}
