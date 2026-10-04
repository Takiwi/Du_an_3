import { Franchise } from '@domain/entities/franchise/franchise.entity';
import { IFranchiseRepository } from '@domain/repositories/IFranchise.repository';
import { FranchiseId } from '@domain/value-objects/franchiseId.vo';
import { PrismaService } from '@infrastructure/database/prisma.service';
import { asyncHandlerPrismaError } from '@infrastructure/helpers/asyncHandlerPrismaError.helper';
import { PrismaTransaction } from '@infrastructure/services/prisma-transaction-context.service';
import { Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { Result } from 'neverthrow';

@Injectable()
export class FranchiseRepository implements IFranchiseRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly prismaTransaction: PrismaTransaction,
  ) {}

  async deleteFranchise(
    franchiseId: FranchiseId,
  ): Promise<Result<void, AppError>> {
    return await asyncHandlerPrismaError(async () => {
      await this.client.franchise.delete({
        where: { id: franchiseId.toString() },
      });
    });
  }

  async findByName(name: string): Promise<Result<Franchise | null, AppError>> {
    return await asyncHandlerPrismaError(async () => {
      const result = await this.client.franchise.findUnique({
        where: { name },
        include: { animes: { select: { animeId: true } } },
      });

      if (!result) return null;

      const animeIds = result.animes.map((id) => id.animeId);

      return Franchise.reconstitute({ ...result, anime: animeIds });
    });
  }

  async findById(id: FranchiseId): Promise<Result<Franchise | null, AppError>> {
    return await asyncHandlerPrismaError(async () => {
      const result = await this.client.franchise.findUnique({
        where: { id: id.toString() },
        include: { animes: { select: { animeId: true } } },
      });

      if (!result) return null;

      const animeIds = result?.animes.map((anime) => anime.animeId);

      return Franchise.reconstitute({ anime: animeIds, ...result });
    });
  }

  async updateFranchise(
    franchise: Franchise,
    description: string | null | undefined,
  ): Promise<Result<void, AppError>> {
    return await asyncHandlerPrismaError(async () => {
      await this.client.franchise.update({
        where: { id: franchise.getId().toString() },
        data: {
          name: franchise.getName(),
          animes: {
            connect: franchise.getAnime().map((anime) => ({
              animeId_franchiseId: {
                animeId: anime.toString(),
                franchiseId: franchise.getId().toString(),
              },
            })),
          },
          description: description,
        },
      });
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
  ): Promise<Result<void, AppError>> {
    return await asyncHandlerPrismaError(async () => {
      await this.client.franchise.create({
        data: {
          id: franchise.getId().toString(),
          name: franchise.getName(),
          description: description,
        },
      });
    });
  }

  private get client() {
    return this.prismaTransaction.getPrismaClient(this.prisma);
  }
}
