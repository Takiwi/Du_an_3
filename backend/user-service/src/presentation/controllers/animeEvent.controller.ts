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
      this.rabbitMqService.nack(context);
      return;
    }

    try {
      const payload = rawData.data.data;

      await this.animeDeleteEventUseCase.execute(payload.id);
    } catch (error) {
      this.rabbitMqService.nack(context);
      throw error;
    }

    this.rabbitMqService.ack(context);
  }

  @EventPattern(ANIME_SERVICE_EVENT.ANIME_UPDATED)
  async updatedAnimeEvent(
    @Payload() data: unknown,
    @Ctx() context: RmqContext,
  ) {
    const rawData = updatedAnimeEvent.safeParse(data);

    if (rawData.error) {
      this.rabbitMqService.nack(context);
      return;
    }

    try {
      const payload = rawData.data.data;
      const result = await this.animeUpdateEventUseCase.execute(payload);

      if (result.isErr()) throw result.error;

      this.rabbitMqService.ack(context);
      this.logger.info(`Number of anime record updated: ${result.value}`);
    } catch (error) {
      this.rabbitMqService.nack(context);
      this.logger.error(`Anime snapshot update error: ${error}`);
      throw error;
    }
  }
}
