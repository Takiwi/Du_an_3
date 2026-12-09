import {
  AnimeRatingRecord,
  IAnimeRatingRepository,
} from '@domain/repositories/IAnimeRating.repository';
import { UserId } from '@domain/value-objects/userId.vo';
import { PrismaService } from '@infrastructure/database/prisma.service';
import { PrismaTransaction } from '@infrastructure/services/prisma-transaction-context.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class AnimeRatingRepository implements IAnimeRatingRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly prismaTransaction: PrismaTransaction,
  ) {}

  async findByAnimeIdAndUserId(
    animeId: string,
    userId: string,
  ): Promise<number | null> {
    const result = await this.client.animeRating.findUnique({
      where: { animeId_userId: { animeId, userId } },
    });

    return result ? result.score : null;
  }

  async insertAnimeRating(
    animeId: string,
    userId: string,
    score: number,
  ): Promise<void> {
    await this.client.animeRating.create({
      data: {
        animeId,
        userId,
        score,
      },
    });
  }

  async updateAnimeRating(
    animeId: string,
    userId: string,
    score: number,
  ): Promise<void> {
    await this.client.animeRating.update({
      where: { animeId_userId: { animeId, userId } },
      data: { score },
    });
  }

  async deleteAnimeRating(animeId: string, userId: string): Promise<void> {
    await this.client.animeRating.delete({
      where: { animeId_userId: { animeId, userId } },
    });
  }

  async findManyByUserId(userId: UserId): Promise<AnimeRatingRecord[]> {
    return await this.client.animeRating.findMany({
      where: { userId: userId.toString() },
      select: { animeId: true, userId: true, score: true },
    });
  }

  private get client() {
    return this.prismaTransaction.getPrismaClient(this.prisma);
  }
}
