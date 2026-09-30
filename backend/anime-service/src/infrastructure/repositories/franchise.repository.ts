import { Franchise } from '@domain/entities/franchise/franchise.entity';
import { IFranchiseRepository } from '@domain/repositories/IFranchise.repository';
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
