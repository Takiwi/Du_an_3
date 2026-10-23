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

export interface ValidatedVideoInfo {
  mimeType: string;
  formatName: string;
  durationSeconds: number;
  width: number;
  height: number;
  codecName?: string;
}

export interface IFfmpeg {
  transcodingVideo(objectKey: string): Promise<Result<void, AppError>>;
  validateVideo(
    objectKey: string,
  ): Promise<Result<ValidatedVideoInfo, AppError>>;
  getVideoMetadata(objectKey: string): Promise<Result<VideoMetadata, AppError>>;
}
