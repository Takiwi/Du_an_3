import { DeleteMediaAssetUsecase } from '@application/usecases/deleteMediaAsset.usecase';
import { Controller } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import {
  ANIME_SERVICE_EVENT,
  type DeletedAnimeEvent,
  deletedEpisodeEvent,
  RabbitMqService,
  type DeletedEpisodeEvent,
  deletedAnimeEvent,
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

    try {
      if (payload.data.data.mediaVideoId) {
        const result = await this.deleteMediaAssetUsecase.execute(
          payload.data.data.mediaVideoId,
        );

        if (result.isErr()) {
          this.rabbitMqService.nack(context);
          return;
        }
      }

      this.rabbitMqService.ack(context);
    } catch (error) {
      this.rabbitMqService.nack(context);
      throw error;
    }
  }

  @EventPattern(ANIME_SERVICE_EVENT.ANIME_DELETED)
  async deleteAnime(
    @Payload() event: DeletedAnimeEvent,
    @Ctx() context: RmqContext,
  ) {
    const payload = deletedAnimeEvent.safeParse(event);

    if (payload.error) {
      this.rabbitMqService.nack(context);
      return;
    }

    const rawDate = payload.data.data;

    try {
      if (rawDate.banner) {
        const result = await this.deleteMediaAssetUsecase.execute(
          rawDate.banner,
        );

        if (result.isErr()) {
          this.rabbitMqService.nack(context);
          return;
        }
      }

      if (rawDate.poster) {
        const result = await this.deleteMediaAssetUsecase.execute(
          rawDate.poster,
        );

        if (result.isErr()) {
          this.rabbitMqService.nack(context);
          return;
        }
      }

      this.rabbitMqService.ack(context);
    } catch (error) {
      this.rabbitMqService.nack(context);
      throw error;
    }
  }
}
