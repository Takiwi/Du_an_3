export const MEDIA_EVENT_TOKEN = 'IMediaAssetEvent';

export interface IMediaAssetEvent {
  transcodingSuccessful(mediaAssetId: string);
}
