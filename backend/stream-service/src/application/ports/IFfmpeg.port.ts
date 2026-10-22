import { AppError } from '@packages/pattern';
import { Result } from 'neverthrow';

export const FFMPEG_TOKEN = 'IFfmpeg';

export interface VideoMetadata {
  format?: {
    format_name?: string;
    duration?: string;
    [key: string]: unknown;
  };
  streams?: Array<{
    codec_type?: string;
    [key: string]: unknown;
  }>;
  [key: string]: unknown;
}

export interface IFfmpeg {
  transcodingVideo(objectKey: string): Promise<Result<void, AppError>>;
  validateVideo(objectKey: string): Promise<Result<boolean, AppError>>;
  getVideoMetadata(objectKey: string): Promise<Result<VideoMetadata, AppError>>;
}
