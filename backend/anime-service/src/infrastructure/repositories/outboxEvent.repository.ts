import {
  CreateOutboxEvent,
  type IOutboxEventRepository,
} from '@domain/repositories/IOutbox.repository';
import { OutboxStatus } from '@generated/prisma/enums';
import { PrismaService } from '@infrastructure/database/prisma.service';
import { PrismaTransaction } from '@infrastructure/services/prisma-transaction-context.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class OutboxEventRepository implements IOutboxEventRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly prismaTransaction: PrismaTransaction,
  ) {}

  async updateStatusOutboxEvent(id: string, status: string): Promise<void> {
    await this.client.outboxEvent.update({
      where: { id },
      data: {
        status: status as OutboxStatus,
        publishedAt: status === 'PUBLISHED' ? new Date() : undefined,
        lastError: null,
      },
    });
  }

  async updateAttemptOutboxEvent(id: string, error: string) {
    await this.client.outboxEvent.update({
      where: { id },
      data: {
        attempts: { increment: 1 },
        nextAttemptAt: new Date(Date.now() + 5000),
        lastError: error,
      },
    });
  }

  async findManyByPendingStatus(): Promise<
    { eventId: string; eventType: string; payload: unknown }[]
  > {
    const results = await this.client.outboxEvent.findMany({
      where: {
        status: 'PENDING',
        nextAttemptAt: { lte: new Date() },
      },
      select: { id: true, eventType: true, payload: true },
      orderBy: { createdAt: 'asc' },
      take: 50,
    });

    return results.map((item) => ({
      eventId: item.id,
      eventType: item.eventType,
      payload: item.payload,
    }));
  }

  async insertOutbox<T>(event: CreateOutboxEvent, payload: T): Promise<void> {
    await this.client.outboxEvent.create({
      data: {
        aggregateId: event.aggregateId,
        aggregateType: event.aggregateType,
        eventType: event.eventType,
        payload: payload as any,
        status: 'PENDING',
      },
    });
  }

  private get client() {
    return this.prismaTransaction.getPrismaClient(this.prisma);
  }
}
