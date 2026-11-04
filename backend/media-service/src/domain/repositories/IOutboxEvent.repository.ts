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
  insertOutboxEvent(outboxEvent: OutboxEventSchema): Promise<void>;

  updateStatusOutboxEvent(id: string): Promise<void>;

  updateAttemptOutboxEvent(id: string, error: string): Promise<void>;

  findManyByPendingStatus(): Promise<{ id: string; objectKey: string }[]>;
}
