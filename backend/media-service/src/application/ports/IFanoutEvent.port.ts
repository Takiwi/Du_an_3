export const FANOUT_EVENT_TOKEN = 'IFanoutEvent';

export interface IFanoutEvent {
  uploadedVideoSuccess(mediaAssetId: string): Promise<void>;
}
