export interface OutboxEventSchema {
  eventType: string;
  aggregateType: string;
  aggregateId: string;
  payload: unknown;
}

export const OUTBOX_EVENT_TOKEN = 'IOutboxEventRepository';

export interface IOutboxEventRepository {
  insertOutboxEvent(outboxEvent: OutboxEventSchema): Promise<void>;

  updateStatusOutboxEvent(id: string): Promise<void>;

  updateAttemptOutboxEvent(id: string, error: string): Promise<void>;

  findManyByPendingStatus(): Promise<
    { id: string; eventType: string; payload: unknown }[]
  >;
}
