import {
  AnimeRankingItem,
  AnimeRatingRecord,
  AnimeRatingStat,
  IAnimeRatingRepository,
} from '@domain/repositories/IAnimeRating.repository';
import { PrismaService } from '@infrastructure/database/prisma.service';
import { PrismaTransaction } from '@infrastructure/services/prisma-transaction-context.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class AnimeRatingRepository implements IAnimeRatingRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly prismaTransaction: PrismaTransaction,
  ) {}

  async getAll(): Promise<AnimeRatingRecord[]> {
    const results = await this.client.animeRating.findMany();

    return results.map((result) => ({
      animeId: result.animeId,
      userId: result.userId,
      score: result.score.toNumber(),
      weightedScore: result.weightedScore.toNumber(),
    }));
  }

  async calculatorTotalAverage(): Promise<number> {
    const result = await this.client.animeRating.aggregate({
      _avg: { score: true },
    });

    return result._avg.score?.toNumber() ?? 0;
  }

  async findByAnimeIdAndUserId(
    animeId: string,
    userId: string,
  ): Promise<number | null> {
    const result = await this.client.animeRating.findUnique({
      where: { animeId_userId: { animeId, userId } },
    });

    return result ? result.score.toNumber() : null;
  }

  async countRating(animeId: string): Promise<number> {
    return await this.client.animeRating.count({ where: { animeId } });
  }

  async insertAnimeRating(
    animeId: string,
    userId: string,
    score: number,
    weightedScore: number,
  ): Promise<void> {
    await this.client.animeRating.create({
      data: {
        animeId,
        userId,
        score,
        weightedScore,
      },
    });
  }

  async updateAnimeRating(
    animeId: string,
    userId: string,
    score: number,
    weightedScore: number,
  ): Promise<void> {
    await this.client.animeRating.update({
      where: { animeId_userId: { animeId, userId } },
      data: { score, weightedScore },
    });
  }

  async updateManyAnimeRating(
    animeId: string,
    userId: string,
    score: number,
    weightedScore: number,
  ): Promise<void> {
    await this.client.animeRating.update({
      where: { animeId_userId: { animeId, userId } },
      data: { score, weightedScore },
    });
  }

  async updateWeightedScoreByAnimeId(
    animeId: string,
    weightedScore: number,
  ): Promise<void> {
    await this.client.animeRating.updateMany({
      where: { animeId },
      data: { weightedScore },
    });
  }

  async deleteAnimeRating(animeId: string, userId: string): Promise<void> {
    await this.client.animeRating.delete({
      where: { animeId_userId: { animeId, userId } },
    });
  }

  async getAnimeRatingStats(): Promise<AnimeRatingStat[]> {
    const stats = await this.client.animeRating.groupBy({
      by: ['animeId'],
      _avg: { score: true },
      _count: { score: true },
    });

    return stats.map((stat) => ({
      animeId: stat.animeId,
      averageScore: stat._avg.score?.toNumber() ?? 0,
      count: stat._count.score,
    }));
  }

  async getRanking(
    limit: number = 50,
    offset: number = 0,
  ): Promise<AnimeRankingItem[]> {
    const ranked = await this.client.animeRating.groupBy({
      by: ['animeId'],
      _avg: { score: true },
      _max: { weightedScore: true },
      _count: { score: true },
      orderBy: {
        _max: {
          weightedScore: 'desc',
        },
      },
      take: limit,
      skip: offset,
    });

    return ranked.map((item) => ({
      animeId: item.animeId,
      weightedScore: item._max.weightedScore?.toNumber() ?? 0,
      count: item._count.score,
      averageScore: item._avg.score?.toNumber() ?? 0,
    }));
  }

  private get client() {
    return this.prismaTransaction.getPrismaClient(this.prisma);
  }
}
