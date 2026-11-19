export type MediaType = 'IMAGE' | 'VIDEO';
export type Purpose =
  'AVATAR' | 'POSTER' | 'BANNER' | 'EPISODE_VIDEO' | 'THUMBNAIL';
export type Status =
  'UPLOADED' | 'UPLOADING' | 'PROCESSING' | 'READY' | 'FAILED' | 'DELETING';

export interface BaseMediaAsset {
  id?: string;
  mediaType: string;
  purpose: string;
  status: string;
  mimeType: string;
  ownerId: string;
}

export interface PureMediaAsset extends BaseMediaAsset {
  id: string;
  originalObjectKey: string;
}

export type UpdateMediaAssetProps = Partial<Omit<PureMediaAsset, 'id'>>;
