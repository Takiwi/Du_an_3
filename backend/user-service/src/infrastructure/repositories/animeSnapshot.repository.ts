import { AnimeSnapshot } from '@domain/entities/animeSnapshot/animeSnapshot.entity';
import { IAnimeSnapshotRepository } from '@domain/repositories/IAnimeSnapshot.repository';
import { AnimeId } from '@domain/value-objects/animeId.vo';
import { PrismaService } from '@infrastructure/database/prisma.service';
import { PrismaTransaction } from '@infrastructure/services/prisma-transaction-context.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class AnimeSnapshotRepository implements IAnimeSnapshotRepository {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly prismaTransaction: PrismaTransaction,
  ) {}

  async deleteAnime(animeId: AnimeId): Promise<number> {
    const result = await this.client.animeSnapshot.deleteMany({
      where: { id: animeId.toString() },
    });

    return result.count;
  }

  async findById(animeId: AnimeId): Promise<AnimeSnapshot | null> {
    const result = await this.client.animeSnapshot.findUnique({
      where: { id: animeId.toString() },
    });

    return result ? AnimeSnapshot.reconstitute(result) : null;
  }

  async insertAnime(animeSnapshot: AnimeSnapshot): Promise<void> {
    await this.client.animeSnapshot.create({
      data: {
        id: animeSnapshot.getId().toString(),
        title: animeSnapshot.getTitle(),
        poster: animeSnapshot.getPoster()?.toString(),
        updateAt: animeSnapshot.getUpdateAt(),
      },
    });
  }

  async updateAnime(animeSnapshot: AnimeSnapshot): Promise<number> {
    const result = await this.client.animeSnapshot.updateMany({
      where: { id: animeSnapshot.getId().toString() },
      data: {
        title: animeSnapshot.getTitle(),
        poster: animeSnapshot.getPoster()?.toString() ?? null,
        updateAt: animeSnapshot.getUpdateAt(),
      },
    });

    return result.count;
  }

  private get client() {
    return this.prismaTransaction.getPrismaClient(this.prismaService);
  }
}
