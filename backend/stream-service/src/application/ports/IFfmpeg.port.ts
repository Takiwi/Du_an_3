import { AppError } from '@packages/pattern';
import { Result } from 'neverthrow';

export const FFMPEG_TOKEN = 'IFfmpeg';

export interface IFfmpeg {
  transcodingVideo(objectKey: string): Promise<Result<void, AppError>>;
}
