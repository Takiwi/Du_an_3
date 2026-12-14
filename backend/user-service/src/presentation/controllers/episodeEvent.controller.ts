import { EpisodeEventDeleteUseCase } from '@application/useCases/episodeSnapshot/episodeDeleteEvent.usecase';
import { Controller } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import {
  ANIME_SERVICE_EVENT,
  deletedEpisodeEvent,
  RabbitMqService,
  USER_ANIME_TOPOLOGY,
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
      this.rabbitMqService.sendToDlq(
        context,
        USER_ANIME_TOPOLOGY.dlqQueue,
        'Invalid EPISODE_DELETE payload',
      );
      return;
    }

    try {
      const payload = rawData.data.data;
      await this.rabbitMqService.runWithTimeout(
        () => this.episodeEventDeleteUseCase.execute(payload.episodeId),
        undefined,
        ANIME_SERVICE_EVENT.EPISODE_DELETE,
      );

      this.rabbitMqService.ack(context);
    } catch (error) {
      this.rabbitMqService.handleRetryOrDlq(
        context,
        USER_ANIME_TOPOLOGY,
        error,
      );
    }
  }
}
