import { AnimeDeleteEventUseCase } from '@application/useCases/animeSnapshot/animeDeleteEvent.usecase';
import { AnimeUpdateEventUseCase } from '@application/useCases/animeSnapshot/animeUpdateEvent.usecase';
import { Controller, Inject } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';
import {
  ANIME_SERVICE_EVENT,
  deletedAnimeEvent,
  RabbitMqService,
  updatedAnimeEvent,
  USER_ANIME_TOPOLOGY,
} from '@packages/messaging';

@Controller()
export class AnimeEventController {
  constructor(
    @Inject(LOGGER_TOKEN) private readonly logger: ILogger,
    private readonly rabbitMqService: RabbitMqService,
    private readonly animeDeleteEventUseCase: AnimeDeleteEventUseCase,
    private readonly animeUpdateEventUseCase: AnimeUpdateEventUseCase,
  ) {}

  @EventPattern(ANIME_SERVICE_EVENT.ANIME_DELETED)
  async deletedAnimeEvent(
    @Payload() data: unknown,
    @Ctx() context: RmqContext,
  ) {
    const rawData = deletedAnimeEvent.safeParse(data);

    if (rawData.error) {
      this.rabbitMqService.sendToDlq(
        context,
        USER_ANIME_TOPOLOGY.dlqQueue,
        'Invalid ANIME_DELETED payload',
      );
      return;
    }

    try {
      const payload = rawData.data.data;

      await this.rabbitMqService.runWithTimeout(
        () => this.animeDeleteEventUseCase.execute(payload.id),
        undefined,
        ANIME_SERVICE_EVENT.ANIME_DELETED,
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

  @EventPattern(ANIME_SERVICE_EVENT.ANIME_UPDATED)
  async updatedAnimeEvent(
    @Payload() data: unknown,
    @Ctx() context: RmqContext,
  ) {
    const rawData = updatedAnimeEvent.safeParse(data);

    if (rawData.error) {
      this.rabbitMqService.sendToDlq(
        context,
        USER_ANIME_TOPOLOGY.dlqQueue,
        'Invalid ANIME_UPDATED payload',
      );
      return;
    }

    try {
      const payload = rawData.data.data;
      const result = await this.rabbitMqService.runWithTimeout(
        () => this.animeUpdateEventUseCase.execute(payload),
        undefined,
        ANIME_SERVICE_EVENT.ANIME_UPDATED,
      );

      if (result.isErr()) throw result.error;

      this.rabbitMqService.ack(context);
      this.logger.info(`Number of anime record updated: ${result.value}`);
    } catch (error) {
      this.logger.error(`Anime snapshot update error: ${error}`);
      this.rabbitMqService.handleRetryOrDlq(
        context,
        USER_ANIME_TOPOLOGY,
        error,
      );
    }
  }
}
