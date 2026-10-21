import { IFfmpeg } from '@application/ports/IFfmpeg.port';
import { Inject, Injectable } from '@nestjs/common';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';
import { AppError } from '@packages/pattern';
import { spawn } from 'child_process';
import { err, ok, Result } from 'neverthrow';
import path from 'path';
import { access, mkdir } from 'fs/promises';
import { getVideoId } from 'src/helpers/getVideoId.helper';

@Injectable()
export class FFmpegService implements IFfmpeg {
  private readonly INPUT_PATH = path.join(__dirname, '../../media/video');
  private readonly OUTPUT_PATH = path.join(__dirname, '../../media/hls');

  constructor(@Inject(LOGGER_TOKEN) private readonly logger: ILogger) {}

  async transcodingVideo(objectKey: string): Promise<Result<void, AppError>> {
    const id = getVideoId(objectKey);

    if (id.isErr()) return err(id.error);

    const inputFile = path.join(this.INPUT_PATH, id.value, 'origin.mp4');
    const outputDir = path.join(this.OUTPUT_PATH, id.value);

    try {
      await access(inputFile);
    } catch {
      return err(new AppError('VIDEO_NOT_FOUND', 'No source video was found'));
    }

    try {
      await mkdir(outputDir, { recursive: true });
      await new Promise<void>((resolve, reject) => {
        const ffmpeg = spawn('ffmpeg', [
          '-y',
          '-i',
          inputFile,
          '-c:v',
          'libx264',
          '-preset',
          'fast',
          '-crf',
          '23',
          '-c:a',
          'aac',
          '-hls_time',
          '6',
          '-hls_playlist_type',
          'vod',
          '-hls_segment_filename',
          path.join(outputDir, 'segment_%03d.ts'),
          '-f',
          'hls',
          path.join(outputDir, 'playlists.m3u8'),
        ]);

        ffmpeg.stderr.on('data', (data: Buffer) => {
          this.logger.error(data.toString('utf8'));
        });

        ffmpeg.once('error', reject);

        ffmpeg.once('close', (code) => {
          if (code === 0) {
            resolve();
          } else {
            reject(
              new AppError(
                'TRANSCODE_FAILED',
                `FFmpeg exited with code ${code}`,
              ),
            );
          }
        });
      });

      return ok();
    } catch (error) {
      return err(
        error instanceof AppError
          ? error
          : new AppError(
              'TRANSCODE_FAILED',
              error instanceof Error ? error.message : String(error),
            ),
      );
    }
  }
}
