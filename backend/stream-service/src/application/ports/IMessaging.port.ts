import { ValidatedVideoInfo } from './IFfmpeg.port';

export const FANOUT_EVENT_TOKEN = 'IFanoutEvent';

export interface IFanoutEvent {
  transcodingSuccessful(
    mediaAssetId: string,
    metadata: ValidatedVideoInfo,
  ): void;
}
