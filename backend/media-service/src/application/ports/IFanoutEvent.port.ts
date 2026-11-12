export const FANOUT_EVENT_TOKEN = 'IFanoutEvent';

export interface IFanoutEvent {
  uploadedVideoSuccess(pattern: string, payload: unknown): void;
}
