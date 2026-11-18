import { UpdateAnimeUseCase } from '@application/usecase/anime/updateAnime.usecase';
import { UpdateEpisodeUseCase } from '@application/usecase/episode/updateEpisode.usecase';
import { Controller } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import {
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
  ) {}

  @EventPattern(MEDIA_SERVICE_EVENT.EPISODE_VIDEO_UPLOADED)
  async videoUploadedHandle(
    @Payload() event: UploadedMediaEvent,
    @Ctx() context: RmqContext,
  ) {
    const payload = uploadedMediaEvent.safeParse(event);

    if (payload.error) {
      this.rabbitMqService.nack(context);
      return;
    }

    const rawData = payload.data.data;
    const videoMediaId = rawData.objectKey.split('/')[2];

    if (rawData.purpose !== 'EPISODE_VIDEO') {
      this.rabbitMqService.ack(context);
      return;
    }

    const result = await this.updateEpisodeUseCase.execute(rawData.ownerId, {
      videoMediaId,
    });

    if (result.isErr()) {
      this.rabbitMqService.nack(context);
      return;
    }

    this.rabbitMqService.ack(context);
  }

  @EventPattern(MEDIA_SERVICE_EVENT.BANNER_UPLOADED)
  async bannerUploadHandler(
    @Payload() event: UploadedMediaEvent,
    @Ctx() context: RmqContext,
  ) {
    const payload = uploadedMediaEvent.safeParse(event);

    if (payload.error) {
      this.rabbitMqService.nack(context);
      return;
    }

    const rawData = payload.data.data;
    const mediaAssetId = rawData.objectKey.split('/')[2];

    if (rawData.purpose !== 'BANNER') {
      this.rabbitMqService.ack(context);
      return;
    }

    const result = await this.updateAnimeUseCase.execute(rawData.ownerId, {
      banner: mediaAssetId ?? null,
    });

    if (result.isErr()) {
      this.rabbitMqService.nack(context);
      return;
    }

    this.rabbitMqService.ack(context);
  }

  @EventPattern(MEDIA_SERVICE_EVENT.POSTER_UPLOADED)
  async posterUploadHandler(
    @Payload() event: UploadedMediaEvent,
    @Ctx() context: RmqContext,
  ) {
    const payload = uploadedMediaEvent.safeParse(event);

    if (payload.error) {
      this.rabbitMqService.nack(context);
      return;
    }

    const rawData = payload.data.data;
    const mediaAssetId = rawData.objectKey.split('/')[2];

    if (rawData.purpose !== 'POSTER') {
      this.rabbitMqService.ack(context);
      return;
    }

    const result = await this.updateAnimeUseCase.execute(rawData.ownerId, {
      poster: mediaAssetId,
    });

    if (result.isErr()) {
      this.rabbitMqService.nack(context);
      return;
    }

    this.rabbitMqService.ack(context);
  }
}
