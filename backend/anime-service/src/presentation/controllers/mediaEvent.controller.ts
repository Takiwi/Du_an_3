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
  ) {}

  @EventPattern(MEDIA_SERVICE_EVENT.EPISODE_VIDEO_UPLOADED)
  async mediaUploadedHandle(
    @Payload() event: UploadedMediaEvent,
    @Ctx() context: RmqContext,
  ) {
    const payload = uploadedMediaEvent.safeParse(event);

    if (payload.error) {
      this.rabbitMqService.nack(context);
      return;
    }

    const rawData = payload.data.data;
    const videoMediaId = rawData.objectKey.split('/')[1];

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
}
