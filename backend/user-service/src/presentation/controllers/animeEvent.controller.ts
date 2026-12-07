import { AnimeDeleteEventUseCase } from '@application/useCases/animeSnapshot/animeDeleteEvent.usecase';
import { Controller } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import {
  ANIME_SERVICE_EVENT,
  deletedAnimeEvent,
  RabbitMqService,
} from '@packages/messaging';

@Controller()
export class AnimeEventController {
  constructor(
    private readonly rabbitMqService: RabbitMqService,
    private readonly animeDeleteEventUseCase: AnimeDeleteEventUseCase,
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
}
