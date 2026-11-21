import { Anime } from '@domain/entities/anime/anime.entity';
import { IAnimeRepository } from '@domain/repositories/IAnime.repository';
import { AnimeId } from '@domain/value-objects/animeId.vo';
import { Season } from '@generated/prisma/enums';
import { PrismaService } from '@infrastructure/database/prisma.service';
import { PrismaTransaction } from '@infrastructure/services/prisma-transaction-context.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class AnimeRepository implements IAnimeRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly prismaTransaction: PrismaTransaction,
  ) {}

  async getAnimeList(
    season: 'Winter' | 'Spring' | 'Summer' | 'Fall',
    year: number,
    category: string,
    status: string,
    page?: number,
    limit?: number,
    sort?: 'latest' | 'popular' | 'rating',
  ): Promise<Anime[]> {
    const orderBy =
      sort === 'popular'
        ? { views: 'desc' as const }
        : sort === 'rating'
          ? { rating: 'desc' as const }
          : { releaseDate: 'desc' as const };

    const results = await this.client.anime.findMany({
      where: {
        OR: [
          {
            season,
            releaseDate: {
              gte: new Date(year, 0, 1),
              lt: new Date(year + 1, 0, 1),
            },
            status,
            categories: { some: { category: { title: category } } },
          },
        ],
      },
      include: { categories: { select: { categoryId: true } } },
      take: limit,
      orderBy,
    });

    return results.map((result) => {
      const categories = result.categories.map((cate) => cate.categoryId);

      return Anime.reconstitute({ ...result, categories });
    });
  }

  async findMyById(ids: AnimeId[]): Promise<Anime[]> {
    const results = await this.client.anime.findMany({
      where: { id: { in: ids.map((id) => id.toString()) } },
      include: { categories: { select: { categoryId: true } } },
    });

    // const categories = results.map((result) => result.categories);

    return results.map((result) => {
      const categories = result.categories.map((cate) => cate.categoryId);

      return Anime.reconstitute({ ...result, categories });
    });
  }

  async insertAnimeWithFranchise(
    franchiseId: string,
    anime: Anime,
  ): Promise<void> {
    const season = anime.getReleaseSchedule().getSeason();
    const releaseDate = anime.getReleaseSchedule().getReleaseDate();

    await this.client.anime.create({
      data: {
        id: anime.getId().toString(),
        title: anime.getTitle(),
        season: season,
        releaseDate: releaseDate,
        author: anime.getAuthor(),
        studio: anime.getStudio(),
        isPublished: anime.getIsPublic(),
        rating: anime.getRating().getValue(),
        status: anime.getStatus(),
        views: anime.getViews(),
        description: anime.getDescription()?.getValue(),
        poster: anime.getPoster()?.toString(),
        banner: anime.getBanner()?.toString(),
        franchises: {
          create: {
            franchise: { connect: { id: franchiseId } },
          },
        },
        categories: {
          create: anime.getCategories().map((cate) => ({
            category: {
              connect: { id: cate.toString() },
            },
          })),
        },
      },
    });
  }

  async findByUnique(
    title: string,
    season: string,
    author: string[],
    studio: string[],
  ): Promise<Anime | null> {
    const result = await this.client.anime.findUnique({
      where: {
        title_season_author_studio: {
          title,
          season: season as Season,
          author,
          studio,
        },
      },
      include: { categories: { select: { categoryId: true } } },
    });

    if (!result) return null;

    const categoryId = result.categories.map((id) => id.categoryId);

    return Anime.reconstitute({ ...result, categories: categoryId });
  }

  async deleteAnimeById(animeId: AnimeId): Promise<void> {
    await this.client.anime.delete({
      where: { id: animeId.toString() },
    });
  }

  async updateAnime(anime: Anime): Promise<void> {
    const releaseDate = anime.getReleaseSchedule().getReleaseDate();
    const season = anime.getReleaseSchedule().getSeason();

    await this.client.anime.update({
      where: {
        id: anime.getId().toString(),
      },
      data: {
        title: anime.getTitle(),
        season: season,
        releaseDate: releaseDate,
        isPublished: anime.getIsPublic(),
        rating: anime.getRating().getValue(),
        status: anime.getStatus(),
        author: anime.getAuthor(),
        studio: anime.getStudio(),
        views: anime.getViews(),
        description: anime.getDescription()?.getValue(),
        banner: anime.getBanner()?.toString(),
        poster: anime.getPoster()?.toString(),
        type: anime.getType(),
        categories: {
          deleteMany: {},
          create: anime.getCategories().map((category) => ({
            category: {
              connect: { id: category.toString() },
            },
          })),
        },
      },
    });
  }

  async findById(id: AnimeId): Promise<Anime | null> {
    const result = await this.client.anime.findUnique({
      where: {
        id: id.toString(),
      },
      include: { categories: { select: { categoryId: true } } },
    });

    if (!result) return null;

    const categoryId = result?.categories.map((id) => id.categoryId);

    return Anime.reconstitute({ ...result, categories: categoryId });
  }

  async findManyById(ids: AnimeId[]): Promise<Anime[]> {
    const results = await this.client.anime.findMany({
      where: {
        id: { in: ids.map((id) => id.toString()) },
      },
      include: { categories: { select: { categoryId: true } } },
    });

    return results.map((result) => {
      const categoryId = result.categories.map((id) => id.categoryId);

      return Anime.reconstitute({ ...result, categories: categoryId });
    });
  }

  async insertAnime(anime: Anime): Promise<void> {
    await this.client.anime.create({
      data: {
        id: anime.getId().toString(),
        title: anime.getTitle(),
        author: anime.getAuthor(),
        studio: anime.getStudio(),
        season: anime.getReleaseSchedule().getSeason(),
        rating: anime.getRating().getValue(),
        status: anime.getStatus(),
        views: anime.getViews(),
        releaseDate: anime.getReleaseSchedule().getReleaseDate(),
        description: anime.getDescription()?.getValue(),
        poster: anime.getPoster()?.toString(),
        banner: anime.getBanner()?.toString(),
        categories: {
          create: anime.getCategories().map((cate) => ({
            category: {
              connect: {
                id: cate.toString(),
              },
            },
          })),
        },
      },
    });
  }

  private get client() {
    return this.prismaTransaction.getPrismaClient(this.prisma);
  }
}
