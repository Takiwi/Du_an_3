export interface CreateOutboxEvent {
  eventType: string;
  aggregateType: string;
  aggregateId: string;
}

export const OUTBOX_PATTERN_TOKEN = 'IOutboxEvent';

export interface IOutboxEventRepository {
  insertOutbox<T>(event: CreateOutboxEvent, payload: T): Promise<void>;

  findManyByPendingStatus(): Promise<
    { eventId: string; eventType: string; payload: unknown }[]
  >;

  updateStatusOutboxEvent(id: string, status: string): Promise<void>;
  updateAttemptOutboxEvent(id: string, error: string): Promise<void>;
}
