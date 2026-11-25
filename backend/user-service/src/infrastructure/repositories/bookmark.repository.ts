import { IBookmarkRepository } from '@domain/repositories/IBookmark.repository';
import { AnimeId } from '@domain/value-objects/animeId.vo';
import { UserId } from '@domain/value-objects/userId.vo';
import { PrismaService } from '@infrastructure/database/prisma.service';
import { PrismaTransaction } from '@infrastructure/services/prisma-transaction-context.service';
import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';

@Injectable()
export class BookmarkRepository implements IBookmarkRepository {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly prismaTransaction: PrismaTransaction,
  ) {}

  async hasBookmark(userId: UserId, animeId: AnimeId): Promise<boolean> {
    const bookmark = await this.client.bookmark.findUnique({
      where: {
        userId_animeId: {
          userId: userId.toString(),
          animeId: animeId.toString(),
        },
      },
      select: { id: true },
    });

    return !!bookmark;
  }

  async insertBookmark(userId: UserId, animeId: AnimeId): Promise<void> {
    await this.client.bookmark.upsert({
      where: {
        userId_animeId: {
          userId: userId.toString(),
          animeId: animeId.toString(),
        },
      },
      create: {
        id: randomUUID(),
        userId: userId.toString(),
        animeId: animeId.toString(),
      },
      update: {},
    });
  }

  private get client() {
    return this.prismaTransaction.getPrismaClient(this.prismaService);
  }
}
