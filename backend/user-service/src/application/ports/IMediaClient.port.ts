import {
  CreateUploadUrlRequest,
  CreateUploadUrlResponse,
} from '@packages/grpc';

export const MEDIA_CLIENT_TOKEN = 'IMediaClient';

export interface IMediaClient {
  getUploadUrl(req: CreateUploadUrlRequest): Promise<CreateUploadUrlResponse>;
}
