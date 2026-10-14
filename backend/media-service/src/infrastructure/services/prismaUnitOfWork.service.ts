import { IUnitOfWork } from '@application/ports/IUnitOfWork.port';
import { PrismaService } from '@infrastructure/database/prisma.database';
import { Injectable } from '@nestjs/common';
import { PrismaTransaction } from './prisma-transaction-context.service';
import { err, Result } from 'neverthrow';
import { AppError } from '@packages/pattern';

@Injectable()
export class PrismaUnitOfWork implements IUnitOfWork {
  constructor(
    private prisma: PrismaService,
    private readonly prismaTransaction: PrismaTransaction,
  ) {}

  async runInTransaction<T>(
    work: () => Promise<Result<T, AppError>>,
  ): Promise<Result<T, AppError>> {
    try {
      const existingTransaction =
        this.prismaTransaction.getCurrentTransaction();

      if (existingTransaction) {
        return await work();
      }

      return await this.prisma.$transaction(async (tx) => {
        const result = await this.prismaTransaction.run({ tx }, work);

        if (result.isErr()) {
          throw result.error;
        }

        return result;
      });
    } catch (error) {
      if (error instanceof AppError) {
        return err(error);
      }

      throw error;
    }
  }
}
