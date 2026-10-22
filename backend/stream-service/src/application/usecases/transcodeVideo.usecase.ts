import { FFMPEG_TOKEN, type IFfmpeg } from '@application/ports/IFfmpeg.port';
import {
  type IMediaAssetEvent,
  MEDIA_EVENT_TOKEN,
} from '@application/ports/IMessaging.port';
import { S3_TOKEN, type IS3 } from '@application/ports/IS3.port';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

@Injectable()
export class TranscodeVideoUseCase {
  constructor(
    @Inject(S3_TOKEN) private readonly s3: IS3,
    @Inject(FFMPEG_TOKEN) private readonly ffmpeg: IFfmpeg,
    @Inject(MEDIA_EVENT_TOKEN) private readonly event: IMediaAssetEvent,
  ) {}

  async execute(objectKey: string): Promise<Result<void, AppError>> {
    // 1. download origin video from s3
    const video = await this.s3.downloadFileFromS3(objectKey);

    if (video.isErr()) return err(video.error);

    // 2. validator video
    const isVideo = await this.ffmpeg.validateVideo(objectKey);

    if (isVideo.isErr()) return err(isVideo.error);

    // 3. transcode video
    const transcode = await this.ffmpeg.transcodingVideo(objectKey);

    if (transcode.isErr()) return err(transcode.error);

    // 4. upload hls
    const result = await this.s3.uploadHls(objectKey);

    if (result.isErr()) return err(result.error);

    // 5. emit event
    const mediaAssetId = objectKey.split('/')[1];

    const videoMetadata = await this.ffmpeg.getVideoMetadata(objectKey);

    if (videoMetadata.isErr()) return err(videoMetadata.error);

    this.event.transcodingSuccessful(mediaAssetId!);

    return ok();
  }
}
