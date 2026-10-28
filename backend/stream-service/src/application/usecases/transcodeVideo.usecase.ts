import { FFMPEG_TOKEN, type IFfmpeg } from '@application/ports/IFfmpeg.port';
import {
  type IMediaAssetEvent,
  MEDIA_EVENT_TOKEN,
} from '@application/ports/IMessaging.port';
import { S3_TOKEN, type IS3 } from '@application/ports/IS3.port';
import { Inject, Injectable } from '@nestjs/common';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

@Injectable()
export class TranscodeVideoUseCase {
  constructor(
    @Inject(S3_TOKEN) private readonly s3: IS3,
    @Inject(FFMPEG_TOKEN) private readonly ffmpeg: IFfmpeg,
    @Inject(MEDIA_EVENT_TOKEN) private readonly event: IMediaAssetEvent,
    @Inject(LOGGER_TOKEN) private readonly logger: ILogger,
  ) {}

  async execute(objectKey: string): Promise<Result<void, AppError>> {
    // 1. download origin video from s3
    this.logger.debug('1. Start download video from s3');
    const video = await this.s3.downloadFileFromS3(objectKey);

    if (video.isErr()) return err(video.error);

    // 2. validator video
    this.logger.debug('2. Validator video');
    const validationResult = await this.ffmpeg.validateVideo(objectKey);

    if (validationResult.isErr()) return err(validationResult.error);

    // 3. transcode video
    this.logger.debug('3. Start transcode video');
    const transcode = await this.ffmpeg.transcodingVideo(objectKey);

    if (transcode.isErr()) return err(transcode.error);

    // 4. upload hls
    this.logger.debug('4. Upload HLS');
    const result = await this.s3.uploadHls(objectKey);

    if (result.isErr()) return err(result.error);

    // 5. emit event
    this.logger.debug('5. Start fine event');
    const mediaAssetId = objectKey.split('/')[1]!;

    this.event.transcodingSuccessful(mediaAssetId, validationResult.value);

    return ok();
  }
}
