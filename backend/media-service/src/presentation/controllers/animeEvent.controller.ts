import { DeleteMediaAssetUsecase } from '@application/usecases/deleteMediaAsset.usecase';
import { Controller } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import {
  ANIME_SERVICE_EVENT,
  deletedEpisodeEvent,
  RabbitMqService,
  type DeletedEpisodeEvent,
} from '@packages/messaging';

@Controller()
export class AnimeEventController {
  constructor(
    private readonly rabbitMqService: RabbitMqService,
    private readonly deleteMediaAssetUsecase: DeleteMediaAssetUsecase,
  ) {}

  @EventPattern(ANIME_SERVICE_EVENT.EPISODE_DELETE)
  async deleteEpisode(
    @Payload() event: DeletedEpisodeEvent,
    @Ctx() context: RmqContext,
  ) {
    const payload = deletedEpisodeEvent.safeParse(event);

    if (payload.error) {
      this.rabbitMqService.nack(context);
      return;
    }

    const result = await this.deleteMediaAssetUsecase.execute(
      payload.data.data.mediaVideoId,
    );

    if (result.isErr()) {
      this.rabbitMqService.nack(context);
      return;
    }

    this.rabbitMqService.ack(context);
  }
}
