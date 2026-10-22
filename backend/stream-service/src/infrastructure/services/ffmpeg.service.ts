import { IFfmpeg, VideoMetadata } from '@application/ports/IFfmpeg.port';
import { Inject, Injectable } from '@nestjs/common';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';
import { AppError } from '@packages/pattern';
import { spawn, execFile } from 'child_process';
import { err, ok, Result } from 'neverthrow';
import path from 'path';
import { access, mkdir } from 'fs/promises';
import { getVideoId } from '@infrastructure/helpers/getVideoId.helper';
import { promisify } from 'node:util';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isVideoMetadata(value: unknown): value is VideoMetadata {
  if (!isRecord(value)) return false;

  if (
    value.streams !== undefined &&
    (!Array.isArray(value.streams) || !value.streams.every(isRecord))
  ) {
    return false;
  }

  return value.format === undefined || isRecord(value.format);
}

@Injectable()
export class FFmpegService implements IFfmpeg {
  private readonly ALLOWED_FORMATS = [
    'mov,mp4,m4a,3gp,3g2,mj2',
    'matroska,webm',
  ];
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

  async validateVideo(objectKey: string): Promise<Result<boolean, AppError>> {
    const metadata = await this.getVideoMetadata(objectKey);

    if (metadata.isErr()) return err(metadata.error);

    const info = metadata.value;
    const hasVideo = info.streams?.some(
      (stream) => stream.codec_type === 'video',
    );
    const formatName =
      typeof info.format?.format_name === 'string'
        ? info.format.format_name
        : '';
    const duration = Number(info.format?.duration);
    const isValid =
      Boolean(hasVideo) &&
      this.ALLOWED_FORMATS.includes(formatName) &&
      Number.isFinite(duration) &&
      duration > 0;

    return ok(isValid);
  }

  async getVideoMetadata(
    objectKey: string,
  ): Promise<Result<VideoMetadata, AppError>> {
    const id = getVideoId(objectKey);

    if (id.isErr()) return err(id.error);

    const run = promisify(execFile);
    const videoPath = path.join(this.INPUT_PATH, id.value, 'origin.mp4');

    try {
      const { stdout } = await run(
        'ffprobe',
        [
          '-v',
          'error',
          '-print_format',
          'json',
          '-show_format',
          '-show_streams',
          videoPath,
        ],
        { timeout: 15000 },
      );

      const metadata: unknown = JSON.parse(stdout);
      if (!isVideoMetadata(metadata)) {
        return err(
          new AppError(
            'VIDEO_METADATA_INVALID',
            'FFprobe returned invalid video metadata',
          ),
        );
      }

      return ok(metadata);
    } catch (error) {
      return err(
        new AppError(
          'VIDEO_METADATA_FAILED',
          error instanceof Error ? error.message : String(error),
        ),
      );
    }
  }
}
