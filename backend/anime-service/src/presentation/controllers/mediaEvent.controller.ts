import { HandleUploadPoster } from '@application/usecase/anime/handleUploadedPoster.usecase';
import { UpdateAnimeUseCase } from '@application/usecase/anime/updateAnime.usecase';
import { UpdateEpisodeUseCase } from '@application/usecase/episode/updateEpisode.usecase';
import { Controller } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import {
  ANIME_MEDIA_TOPOLOGY,
  MEDIA_SERVICE_EVENT,
  RabbitMqService,
  uploadedMediaEvent,
  type UploadedMediaEvent,
} from '@packages/messaging';

@Controller()
export class MediaEventController {
  constructor(
    private readonly rabbitMqService: RabbitMqService,
    private readonly updateEpisodeUseCase: UpdateEpisodeUseCase,
    private readonly updateAnimeUseCase: UpdateAnimeUseCase,
    private readonly handleUploadPoster: HandleUploadPoster,
  ) {}

  @EventPattern(MEDIA_SERVICE_EVENT.EPISODE_VIDEO_UPLOADED)
  async videoUploadedHandle(
    @Payload() event: UploadedMediaEvent,
    @Ctx() context: RmqContext,
  ) {
    const payload = uploadedMediaEvent.safeParse(event);

    if (payload.error) {
      this.rabbitMqService.sendToDlq(
        context,
        ANIME_MEDIA_TOPOLOGY.dlqQueue,
        'Invalid EPISODE_VIDEO_UPLOADED payload',
      );
      return;
    }

    const rawData = payload.data.data;
    const videoMediaId = rawData.objectKey.split('/')[2];

    if (rawData.purpose !== 'EPISODE_VIDEO') {
      this.rabbitMqService.ack(context);
      return;
    }

    try {
      const result = await this.rabbitMqService.runWithTimeout(
        () =>
          this.updateEpisodeUseCase.execute(rawData.ownerId, {
            videoMediaId,
          }),
        undefined,
        MEDIA_SERVICE_EVENT.EPISODE_VIDEO_UPLOADED,
      );

      if (result.isErr()) throw result.error;

      this.rabbitMqService.ack(context);
    } catch (error) {
      this.rabbitMqService.handleRetryOrDlq(
        context,
        ANIME_MEDIA_TOPOLOGY,
        error,
      );
    }
  }

  @EventPattern(MEDIA_SERVICE_EVENT.BANNER_UPLOADED)
  async bannerUploadHandler(
    @Payload() event: UploadedMediaEvent,
    @Ctx() context: RmqContext,
  ) {
    const payload = uploadedMediaEvent.safeParse(event);

    if (payload.error) {
      this.rabbitMqService.sendToDlq(
        context,
        ANIME_MEDIA_TOPOLOGY.dlqQueue,
        'Invalid BANNER_UPLOADED payload',
      );
      return;
    }

    const rawData = payload.data.data;
    const mediaAssetId = rawData.objectKey.split('/')[2];

    if (rawData.purpose !== 'BANNER') {
      this.rabbitMqService.ack(context);
      return;
    }

    try {
      const result = await this.rabbitMqService.runWithTimeout(
        () =>
          this.updateAnimeUseCase.execute(rawData.ownerId, {
            banner: mediaAssetId ?? null,
          }),
        undefined,
        MEDIA_SERVICE_EVENT.BANNER_UPLOADED,
      );

      if (result.isErr()) throw result.error;

      this.rabbitMqService.ack(context);
    } catch (error) {
      this.rabbitMqService.handleRetryOrDlq(
        context,
        ANIME_MEDIA_TOPOLOGY,
        error,
      );
    }
  }

  @EventPattern(MEDIA_SERVICE_EVENT.POSTER_UPLOADED)
  async posterUploadHandler(
    @Payload() event: UploadedMediaEvent,
    @Ctx() context: RmqContext,
  ) {
    const payload = uploadedMediaEvent.safeParse(event);

    if (payload.error) {
      this.rabbitMqService.sendToDlq(
        context,
        ANIME_MEDIA_TOPOLOGY.dlqQueue,
        'Invalid POSTER_UPLOADED payload',
      );
      return;
    }

    const rawData = payload.data.data;
    const mediaAssetId = rawData.objectKey.split('/')[2];

    if (!mediaAssetId) {
      this.rabbitMqService.sendToDlq(
        context,
        ANIME_MEDIA_TOPOLOGY.dlqQueue,
        'Missing mediaAssetId in objectKey',
      );
      return;
    }

    if (rawData.purpose !== 'POSTER') {
      this.rabbitMqService.ack(context);
      return;
    }

    try {
      const result = await this.rabbitMqService.runWithTimeout(
        () => this.handleUploadPoster.execute(rawData.ownerId, mediaAssetId),
        undefined,
        MEDIA_SERVICE_EVENT.POSTER_UPLOADED,
      );

      if (result.isErr()) throw result.error;

      this.rabbitMqService.ack(context);
    } catch (error) {
      this.rabbitMqService.handleRetryOrDlq(
        context,
        ANIME_MEDIA_TOPOLOGY,
        error,
      );
    }
  }
}
