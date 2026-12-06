import { EpisodeEventDeleteUseCase } from '@application/useCases/episodeSnapshot/episodeDeleteEvent.usecase';
import { Controller } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import {
  ANIME_SERVICE_EVENT,
  deletedEpisodeEvent,
  RabbitMqService,
} from '@packages/messaging';

@Controller()
export class EpisodeEventController {
  constructor(
    private readonly rabbitMqService: RabbitMqService,
    private readonly episodeEventDeleteUseCase: EpisodeEventDeleteUseCase,
  ) {}

  @EventPattern(ANIME_SERVICE_EVENT.EPISODE_DELETE)
  async deletedEpisodeEvent(
    @Payload() data: unknown,
    @Ctx() context: RmqContext,
  ) {
    const rawData = deletedEpisodeEvent.safeParse(data);

    if (rawData.error) {
      this.rabbitMqService.nack(context);
      return;
    }

    try {
      const payload = rawData.data.data;
      await this.episodeEventDeleteUseCase.execute(payload.episodeId);
    } catch (error) {
      this.rabbitMqService.nack(context);
      throw error;
    }

    this.rabbitMqService.ack(context);
  }
}
