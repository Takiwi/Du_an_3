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
      data: { status: status as OutboxStatus },
    });
  }

  async updateAttemptOutboxEvent(id: string, error: string) {
    await this.client.outboxEvent.update({
      where: { id },
      data: {
        attempts: 1,
        nextAttemptAt: new Date(Date.now() + 5000),
        lastError: error,
      },
    });
  }

  async findManyByPendingStatus(): Promise<
    {
      id: string;
      mediaVideoId: string;
    }[]
  > {
    const result = await this.client.outboxEvent.findMany({
      where: { status: 'PENDING' },
      select: { id: true, payload: true },
      orderBy: { createdAt: 'asc' },
      take: 50,
    });

    return result.map((event) => ({
      id: event.id,
      mediaVideoId:
        typeof event.payload === 'string'
          ? event.payload
          : (JSON.stringify(event.payload) ?? 'null'),
    }));
  }

  async insertOutbox<T>(event: CreateOutboxEvent, payload: T): Promise<void> {
    await this.client.outboxEvent.create({
      data: {
        aggregateId: event.aggregateId,
        aggregateType: event.aggregateType,
        eventType: event.eventType,
        payload: JSON.stringify(payload),
      },
    });
  }

  private get client() {
    return this.prismaTransaction.getPrismaClient(this.prisma);
  }
}
