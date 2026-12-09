import { AnimeSnapshot } from '@domain/entities/animeSnapshot/animeSnapshot.entity';
import {
  GetBookmarks,
  IBookmarkRepository,
} from '@domain/repositories/IBookmark.repository';
import { AnimeId } from '@domain/value-objects/animeId.vo';
import { UserId } from '@domain/value-objects/userId.vo';
import { Prisma } from '@generated/prisma/client';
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

  async getBookmarks(
    userId: UserId,
    page?: number,
    limit?: number,
  ): Promise<GetBookmarks> {
    const defaultPage = page && page > 0 ? page : 1;
    const defaultLimit = limit && limit > 0 ? limit : 10;
    const skip = (defaultPage - 1) * defaultLimit;
    const take = defaultLimit;

    const where: Prisma.BookmarkWhereInput = { userId: userId.toString() };
    const include: Prisma.BookmarkInclude = {
      anime: {
        select: {
          id: true,
          title: true,
          poster: true,
          updateAt: true,
        },
      },
    };

    const [items, total] = await Promise.all([
      this.client.bookmark.findMany({
        where,
        include,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
      this.client.bookmark.count({ where }),
    ]);

    const bookmarks = items
      .filter((item) => !!item.anime)
      .map((item) => AnimeSnapshot.reconstitute(item.anime));

    return { items: bookmarks, total };
  }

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

  async deleteBookmark(userId: UserId, animeId: AnimeId): Promise<void> {
    await this.client.bookmark.deleteMany({
      where: {
        userId: userId.toString(),
        animeId: animeId.toString(),
      },
    });
  }

  async countBookmarkByUserId(userId: UserId): Promise<number> {
    return await this.client.bookmark.count({
      where: {
        userId: userId.toString(),
      },
    });
  }

  private get client() {
    return this.prismaTransaction.getPrismaClient(this.prismaService);
  }
}
