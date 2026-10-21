export type ContentType = 'contextType/image' | 'contextType/video';

export interface CreateUploadUrlInput {
  contentType: string;
  purpose: string;
}
