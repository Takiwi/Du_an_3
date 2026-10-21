import { AppError } from '@packages/pattern';
import { Result } from 'neverthrow';

export interface Payload {
  objectKey: string;
}

export interface OutboxEventSchema {
  eventType: string;
  aggregateType: string;
  aggregateId: string;
  payload: Payload;
}

export interface OutboxEvent extends OutboxEventSchema {
  attempts: number;
  nextAttemptAt: Date;
  lastError: string | null;
}

export const OUTBOX_EVENT_TOKEN = 'IOutboxEventRepository';

export interface IOutboxEventRepository {
  insertOutboxEvent(
    outboxEvent: OutboxEventSchema,
  ): Promise<Result<void, AppError>>;

  updateStatusOutboxEvent(id: string): Promise<Result<void, AppError>>;

  updateAttemptOutboxEvent(
    id: string,
    error: string,
  ): Promise<Result<void, AppError>>;

  findManyByPendingStatus(): Promise<{ id: string; objectKey: string }[]>;
}
