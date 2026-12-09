import { Franchise } from '@domain/entities/franchise/franchise.entity';
import {
  FranchiseListOutput,
  IFranchiseRepository,
} from '@domain/repositories/IFranchise.repository';
import { FranchiseId } from '@domain/value-objects/franchiseId.vo';
import { Prisma } from '@generated/prisma/client';
import { PrismaService } from '@infrastructure/database/prisma.service';
import { PrismaTransaction } from '@infrastructure/services/prisma-transaction-context.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class FranchiseRepository implements IFranchiseRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly prismaTransaction: PrismaTransaction,
  ) {}

  async getFranchise(
    page: number,
    limit: number,
    sort: 'newest' | 'oldest',
  ): Promise<FranchiseListOutput> {
    const RESULT_SORT: Record<
      'newest' | 'oldest',
      Prisma.FranchiseOrderByWithRelationInput[]
    > = {
      newest: [{ createdAt: 'desc' }, { id: 'desc' }],
      oldest: [{ createdAt: 'asc' }, { id: 'asc' }],
    };

    const [items, total] = await Promise.all([
      this.client.franchise.findMany({
        orderBy: RESULT_SORT[sort],
        take: limit,
        skip: (page - 1) * limit,
        include: { animes: { select: { animeId: true } } },
      }),
      this.client.franchise.count(),
    ]);

    return {
      items: items.map((item) =>
        Franchise.reconstitute({
          ...item,
          anime: item.animes.map((anime) => anime.animeId),
        }),
      ),
      total,
    };
  }

  async deleteFranchise(franchiseId: FranchiseId): Promise<void> {
    await this.client.franchise.delete({
      where: { id: franchiseId.toString() },
    });
  }

  async findByName(name: string): Promise<Franchise | null> {
    const result = await this.client.franchise.findUnique({
      where: { name },
      include: { animes: { select: { animeId: true } } },
    });

    if (!result) return null;

    const animeIds = result.animes.map((id) => id.animeId);

    return Franchise.reconstitute({ ...result, anime: animeIds });
  }

  async findById(id: FranchiseId): Promise<Franchise | null> {
    const result = await this.client.franchise.findUnique({
      where: { id: id.toString() },
      include: { animes: { select: { animeId: true } } },
    });

    if (!result) return null;

    const animeIds = result?.animes.map((anime) => anime.animeId);

    return Franchise.reconstitute({ anime: animeIds, ...result });
  }

  async updateFranchise(
    franchise: Franchise,
    description: string | null | undefined,
  ): Promise<void> {
    await this.client.franchise.update({
      where: { id: franchise.getId().toString() },
      data: {
        name: franchise.getName(),
        animes: {
          deleteMany: {},
          create: franchise.getAnime().map((animeId) => ({
            anime: {
              connect: { id: animeId.toString() },
            },
          })),
        },
        description: description,
      },
    });
  }

  async isExistedByName(name: string): Promise<boolean> {
    const result = await this.client.franchise.findFirst({
      where: { name },
    });

    return result ? true : false;
  }

  async insertFranchise(
    franchise: Franchise,
    description: string,
  ): Promise<void> {
    await this.client.franchise.create({
      data: {
        id: franchise.getId().toString(),
        name: franchise.getName(),
        description: description,
      },
    });
  }

  private get client() {
    return this.prismaTransaction.getPrismaClient(this.prisma);
  }
}
