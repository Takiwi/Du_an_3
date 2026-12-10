import { Anime } from '@domain/entities/anime/anime.entity';
import {
  AnimeConfirmOutput,
  AnimeListOutput,
  AnimeListQuery,
  AnimeRatingStat,
  IAnimeRepository,
} from '@domain/repositories/IAnime.repository';
import { AnimeId } from '@domain/value-objects/animeId.vo';
import { Prisma } from '@generated/prisma/client';
import { Season } from '@generated/prisma/enums';
import { PrismaService } from '@infrastructure/database/prisma.service';
import { PrismaTransaction } from '@infrastructure/services/prisma-transaction-context.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class AnimeRepository implements IAnimeRepository {
  private SORT_MAP: Record<
    'latest' | 'popular' | 'rating',
    Record<string, 'asc' | 'desc'>[]
  > = {
    latest: [{ createdAt: 'desc' }, { id: 'desc' }],
    popular: [{ views: 'desc' }, { id: 'desc' }],
    rating: [{ weightedRating: 'desc' }, { id: 'desc' }],
  };

  constructor(
    private readonly prisma: PrismaService,
    private readonly prismaTransaction: PrismaTransaction,
  ) {}

  async getAnimeSnapshot(animeId: AnimeId): Promise<AnimeConfirmOutput | null> {
    const result = await this.client.anime.findUnique({
      where: {
        id: animeId.toString(),
        isPublished: true,
      },
    });

    return result
      ? {
          title: result.title,
          poster: result.poster ?? undefined,
          updateAt: result.updatedAt ?? undefined,
        }
      : null;
  }

  async updateWeightedRatingById(
    animeId: string,
    weightedRating: number,
  ): Promise<void> {
    await this.client.anime.updateMany({
      where: { id: animeId },
      data: { weightedRating },
    });
  }

  async calculatorTotalAverage(): Promise<number> {
    const result = await this.client.anime.aggregate({
      _avg: { averageRating: true },
    });

    return result._avg.averageRating ?? 0;
  }

  async getAnimeRatingStats(): Promise<AnimeRatingStat[]> {
    const animes = await this.client.anime.findMany({
      select: {
        id: true,
        averageRating: true,
        ratingCount: true,
      },
    });

    return animes.map((anime) => ({
      id: anime.id,
      averageRating: anime.averageRating,
      ratingCount: anime.ratingCount,
    }));
  }

  async getAnimeList(query: AnimeListQuery): Promise<AnimeListOutput> {
    const releaseYear = query.year
      ? {
          startDate: new Date(`${query.year}-01-01T00:00:00.000Z`),
          endDate: new Date(`${Number(query.year) + 1}-01-01T00:00:00.000Z`),
        }
      : undefined;

    const categoriesList = query.categories
      ? Array.isArray(query.categories)
        ? query.categories
        : [query.categories]
      : undefined;

    const where: Prisma.AnimeWhereInput = {
      season: query.season,
      releaseDate: releaseYear
        ? { gte: releaseYear.startDate, lt: releaseYear.endDate }
        : releaseYear,
      status: query.status,
      categories:
        categoriesList && categoriesList.length > 0
          ? {
              some: {
                category: {
                  title: { in: categoriesList },
                },
              },
            }
          : undefined,
      isPublished: query.includeUnpublished ? undefined : true,
    };

    const include = {
      categories: {
        select: {
          category: {
            select: { id: true, title: true },
          },
        },
      },
    };

    const orderBy = query.sort ? this.SORT_MAP[query.sort] : undefined;

    const skip = (query.page - 1) * query.limit;

    const [items, total] = await Promise.all([
      this.client.anime.findMany({
        where,
        include,
        orderBy,
        skip,
        take: query.limit,
      }),
      this.client.anime.count({ where }),
    ]);

    return {
      items: items.map((result) => {
        const categories = result.categories.map((cate) => cate.category.id);

        return Anime.reconstitute({
          ...result,
          categories,
        });
      }),
      total,
    };
  }

  async findMyById(ids: AnimeId[]): Promise<Anime[]> {
    const results = await this.client.anime.findMany({
      where: { id: { in: ids.map((id) => id.toString()) } },
      include: { categories: { select: { categoryId: true } } },
    });
    return results.map((result) => {
      const categories = result.categories.map((cate) => cate.categoryId);

      return Anime.reconstitute({
        ...result,
        categories,
      });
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
        averageRating: anime.getRating().getAverageScore(),
        status: anime.getStatus(),
        totalEpisodes: anime.getTotalEpisodes(),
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

    return Anime.reconstitute({
      ...result,
      categories: categoryId,
    });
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
        averageRating: anime.getRating().getAverageScore(),
        ratingCount: anime.getRating().getRatingCount(),
        status: anime.getStatus(),
        author: anime.getAuthor(),
        studio: anime.getStudio(),
        views: anime.getViews(),
        totalEpisodes: anime.getTotalEpisodes(),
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

    return Anime.reconstitute({
      ...result,
      categories: categoryId,
    });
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

      return Anime.reconstitute({
        ...result,
        categories: categoryId,
      });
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
        averageRating: anime.getRating().getAverageScore(),
        type: anime.getType(),
        status: anime.getStatus(),
        isPublished: anime.getIsPublic(),
        views: anime.getViews(),
        totalEpisodes: anime.getTotalEpisodes(),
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
