export interface GetUploadUrlRequest {
  purpose: string;
  contentType: string;
}

export interface GetUploadUrlResponse {
  objectKey: string;
  url: string;
}

export const MEDIA_CLIENT_TOKEN = 'IMediaClient';

export interface IMediaClient {
  getUploadUrl(req: GetUploadUrlRequest): Promise<GetUploadUrlResponse>;
}
