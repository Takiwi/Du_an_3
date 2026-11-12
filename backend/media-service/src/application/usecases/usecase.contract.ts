import { TranscodingVideoEvent } from '@packages/messaging';

export type ContentType = 'contextType/image' | 'contextType/video';

export interface CreateUploadUrlInput {
  contentType: string;
  purpose: string;
  mimeType: string;
  ownerId: string;
}

export type handleTranscodingSuccessInput = Pick<TranscodingVideoEvent, 'data'>;
