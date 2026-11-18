export const FANOUT_EVENT_TOKEN = 'IFanoutEvent';

export interface IFanoutEvent {
  publish(pattern: string, payload: unknown): Promise<void> | void;
}
