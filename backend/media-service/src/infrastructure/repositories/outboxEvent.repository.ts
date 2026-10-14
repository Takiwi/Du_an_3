import {
  IOutboxEventRepository,
  OutboxEventSchema,
} from '@domain/repositories/IOutboxEvent.repository';
import { PrismaService } from '@infrastructure/database/prisma.database';
import { asyncHandlerPrismaError } from '@infrastructure/helpers/asyncHandlerPrismaError.helper';
import { PrismaTransaction } from '@infrastructure/services/prisma-transaction-context.service';
import { Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { Result } from 'neverthrow';

@Injectable()
export class OutboxEventRepository implements IOutboxEventRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly prismaTransaction: PrismaTransaction,
  ) {}

  async updateAttemptOutboxEvent(
    id: string,
    error: string,
  ): Promise<Result<void, AppError>> {
    return await asyncHandlerPrismaError(async () => {
      await this.client.outboxEvent.update({
        where: { id },
        data: {
          attempts: { increment: 1 },
          nextAttemptAt: new Date(Date.now() + 5000),
          lastError: error,
        },
      });
    });
  }

  async updateStatusOutboxEvent(id: string): Promise<Result<void, AppError>> {
    return await asyncHandlerPrismaError(async () => {
      await this.client.outboxEvent.update({
        where: {
          id,
        },
        data: {
          status: 'PUBLISHED',
          publishedAt: new Date(),
          attempts: { increment: 1 },
          lastError: null,
        },
      });
    });
  }

  async findManyByPendingStatus(): Promise<
    { id: string; objectKey: string }[]
  > {
    const result = await this.client.outboxEvent.findMany({
      where: { status: 'PENDING', nextAttemptAt: { lte: new Date() } },
      orderBy: { createdAt: 'asc' },
      take: 50,
    });

    return result.map((event) => ({
      id: event.id,
      objectKey:
        typeof event.payload === 'string'
          ? event.payload
          : (JSON.stringify(event.payload) ?? 'null'),
    }));
  }

  async insertOutboxEvent(
    outboxEvent: OutboxEventSchema,
  ): Promise<Result<void, AppError>> {
    return await asyncHandlerPrismaError(async () => {
      await this.client.outboxEvent.create({
        data: {
          aggregateId: outboxEvent.aggregateId,
          aggregateType: outboxEvent.aggregateType,
          eventType: outboxEvent.eventType,
          payload: JSON.stringify(outboxEvent.payload),
        },
      });
    });
  }

  private get client() {
    return this.prismaTransaction.getPrismaClient(this.prisma);
  }
}
