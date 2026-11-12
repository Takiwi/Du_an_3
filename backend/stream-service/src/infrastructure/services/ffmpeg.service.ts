import {
  IFfmpeg,
  ValidatedVideoInfo,
  VideoMetadata,
} from '@application/ports/IFfmpeg.port';
import { Inject, Injectable } from '@nestjs/common';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';
import { AppError } from '@packages/pattern';
import { spawn, execFile } from 'child_process';
import { err, ok, Result } from 'neverthrow';
import path from 'path';
import { access, mkdir } from 'fs/promises';
import { promisify } from 'node:util';
import { videoMetadataSchema } from '@infrastructure/validators/ffprobe.schema';
import { getVideoId } from '@infrastructure/helpers/getVideoId.helper';
import { InfrastructureErrorCode } from '@infrastructure/errors/infrastructure.error';

@Injectable()
export class FFmpegService implements IFfmpeg {
  private readonly FORMAT_TO_MIME: Record<string, string> = {
    'mov,mp4,m4a,3gp,3g2,mj2': 'video/mp4',
    'matroska,webm': 'video/webm',
  };
  private readonly ALLOWED_FORMATS = [
    'mov,mp4,m4a,3gp,3g2,mj2',
    'matroska,webm',
  ];
  private readonly INPUT_PATH = path.join(__dirname, '../../media/videos');
  private readonly OUTPUT_PATH = path.join(__dirname, '../../media/hls');

  constructor(@Inject(LOGGER_TOKEN) private readonly logger: ILogger) {}

  async transcodingVideo(objectKey: string): Promise<Result<void, AppError>> {
    const videoId = getVideoId(objectKey);

    if (videoId.isErr()) {
      return err(videoId.error);
    }

    const inputFile = path.join(this.INPUT_PATH, videoId.value, 'origin.mp4');
    const outputDir = path.join(this.OUTPUT_PATH, videoId.value);

    try {
      await access(inputFile);
    } catch {
      return err(
        new AppError(
          InfrastructureErrorCode.VIDEO_NOT_FOUND,
          'No source video was found',
        ),
      );
    }

    try {
      await mkdir(outputDir, { recursive: true });
      await new Promise<void>((resolve, reject) => {
        const ffmpeg = spawn('ffmpeg', [
          '-loglevel',
          'error',
          '-nostats',
          '-y',
          '-i',
          inputFile,
          '-filter_complex',
          '[0:v]split=3[v1][v2][v3];' +
            '[v1]scale=-2:1080[v1out];[v2]scale=-2:720[v2out];[v3]scale=-2:480[v3out]',

          '-map',
          '[v1out]',
          '-c:v:0',
          'libx264',
          '-b:v:0',
          '5000k',
          '-maxrate:v:0',
          '5350k',
          '-bufsize:v:0',
          '7500k',
          '-map',
          '[v2out]',
          '-c:v:1',
          'libx264',
          '-b:v:1',
          '2800k',
          '-maxrate:v:1',
          '2996k',
          '-bufsize:v:1',
          '4200k',
          '-map',
          '[v3out]',
          '-c:v:2',
          'libx264',
          '-b:v:2',
          '1400k',
          '-maxrate:v:2',
          '1498k',
          '-bufsize:v:2',
          '2100k',

          '-map',
          'a:0',
          '-map',
          'a:0',
          '-map',
          'a:0',
          '-c:a',
          'aac',
          '-b:a',
          '128k',

          '-preset',
          'fast',
          '-g',
          '48',
          '-keyint_min',
          '48',
          '-sc_threshold',
          '0', // keyframe đồng bộ giữa các variant
          '-f',
          'hls',
          '-hls_time',
          '6',
          '-hls_playlist_type',
          'vod',
          '-master_pl_name',
          'master.m3u8',
          '-hls_segment_filename',
          path.join(outputDir, 'v%v/segment_%03d.ts'),
          '-var_stream_map',
          'v:0,a:0 v:1,a:1 v:2,a:2',
          path.join(outputDir, 'v%v/playlist.m3u8'),
        ]);

        let stderrTail = '';
        ffmpeg.stderr.on('data', (data: Buffer) => {
          const chunk = data.toString('utf8');
          this.logger.debug(chunk);
          stderrTail = (stderrTail + chunk).slice(-4000);
        });

        ffmpeg.once('error', (err) =>
          reject(
            new AppError(
              InfrastructureErrorCode.TRANSCODE_FAILED,
              `Cannot start ffmpeg: ${err.message}`,
            ),
          ),
        );

        ffmpeg.once('close', (code) => {
          if (code === 0) return resolve();
          this.logger.error(`FFmpeg exited with code ${code}\n${stderrTail}`);
          reject(
            new AppError(
              InfrastructureErrorCode.TRANSCODE_FAILED,
              `FFmpeg exited with code ${code}: ${stderrTail.slice(-500)}`,
            ),
          );
        });
      });

      this.logger.info('Transcoding video successes');
      return ok();
    } catch (error) {
      return err(
        error instanceof AppError
          ? error
          : new AppError(
              InfrastructureErrorCode.TRANSCODE_FAILED,
              error instanceof Error ? error.message : String(error),
            ),
      );
    }
  }

  async validateVideo(
    objectKey: string,
  ): Promise<Result<ValidatedVideoInfo, AppError>> {
    const metadata = await this.getVideoMetadata(objectKey);

    if (metadata.isErr()) return err(metadata.error);

    const info = metadata.value;

    const videoStream = info.streams?.find(
      (stream) => stream.codec_type === 'video',
    );

    // find video
    if (!videoStream) {
      return err(
        new AppError(
          InfrastructureErrorCode.INVALID_VIDEO,
          'File does not contain a video stream',
        ),
      );
    }

    // Validate format
    const formatName =
      typeof info.format?.format_name === 'string'
        ? info.format.format_name
        : '';
    if (!this.ALLOWED_FORMATS.includes(formatName)) {
      return err(
        new AppError(
          InfrastructureErrorCode.INVALID_VIDEO,
          `Unsupported format: ${formatName}`,
        ),
      );
    }

    // validate duration
    const durationValue = info.format?.duration;
    const parsedDuration =
      typeof durationValue === 'string' ? Number(durationValue) : NaN;
    if (!Number.isFinite(parsedDuration) || parsedDuration <= 0) {
      return err(
        new AppError(
          InfrastructureErrorCode.INVALID_VIDEO,
          'Video has invalid duration',
        ),
      );
    }

    const duration = BigInt(Math.round(parsedDuration));

    const mimeType = this.FORMAT_TO_MIME[formatName];

    // Resolve MIME type from format_name
    if (!mimeType) {
      return err(
        new AppError(
          InfrastructureErrorCode.INVALID_VIDEO,
          `Cannot determine MIME for format: ${formatName}`,
        ),
      );
    }

    return ok({
      mimeType,
      formatName,
      durationSeconds: duration,
      width: typeof videoStream.width === 'number' ? videoStream.width : 0,
      height: typeof videoStream.height === 'number' ? videoStream.height : 0,
      codecName:
        typeof videoStream.codec_name === 'string'
          ? videoStream.codec_name
          : '',
    });
  }

  async getVideoMetadata(
    objectKey: string,
  ): Promise<Result<VideoMetadata, AppError>> {
    const run = promisify(execFile);
    const videoId = getVideoId(objectKey);

    if (videoId.isErr()) {
      return err(videoId.error);
    }

    const videoPath = path.join(this.INPUT_PATH, videoId.value, 'origin.mp4');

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

      const metadata = videoMetadataSchema.safeParse(JSON.parse(stdout));
      if (!metadata.success) {
        return err(
          new AppError(
            InfrastructureErrorCode.VIDEO_METADATA_INVALID,
            'FFprobe returned invalid video metadata',
          ),
        );
      }

      return ok(metadata.data);
    } catch (error) {
      return err(
        new AppError(
          InfrastructureErrorCode.VIDEO_METADATA_FAILED,
          error instanceof Error ? error.message : String(error),
        ),
      );
    }
  }
}
