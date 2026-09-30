import { Controller, Inject } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import {
  ANIME_EVENT,
  createdAnimeEvent,
  type CreatedAnimeEvent,
  deletedAnimeEvent,
  type DeletedAnimeEvent,
  RabbitMqService,
  updatedAnimeEvent,
  type UpdatedAnimeEvent,
} from '@packages/messaging';
import { LOGGER_TOKEN } from '@packages/logging';
import type { ILogger } from '@packages/logging';
import { AnimeService } from 'src/services/anime.service';

@Controller()
export class AnimeRabbitMqController {
  constructor(
    private readonly animeService: AnimeService,
    @Inject(LOGGER_TOKEN) private readonly logger: ILogger,
    private readonly rabbitMqService: RabbitMqService,
  ) {}

  @EventPattern(ANIME_EVENT.CREATED)
  async animeCreated(
    @Payload() data: CreatedAnimeEvent, // It still defaults to a JSON string instead of the configured data type.
    @Ctx() context: RmqContext,
  ) {
    const anime = createdAnimeEvent.safeParse(data);

    if (anime.error) {
      this.rabbitMqService.nack(context);
      return;
    }

    await this.animeService.indexAnime(anime.data);

    this.rabbitMqService.ack(context);

    this.logger.info(`Create ${anime.data.data.id}`);
  }

  @EventPattern(ANIME_EVENT.UPDATED)
  async animeUpdated(
    @Payload() data: UpdatedAnimeEvent,
    @Ctx() context: RmqContext,
  ) {
    const anime = updatedAnimeEvent.safeParse(data);

    if (anime.error) {
      this.rabbitMqService.nack(context);
      return;
    }

    await this.animeService.updateAnime(anime.data);

    this.logger.info(`Update ${anime.data.data.id}`);
  }

  @EventPattern(ANIME_EVENT.DELETED)
  async animeDeleted(
    @Payload() data: DeletedAnimeEvent,
    @Ctx() context: RmqContext,
  ) {
    const anime = deletedAnimeEvent.safeParse(data);

    if (anime.error) {
      this.rabbitMqService.nack(context);

      return;
    }

    await this.animeService.deleteAnime(anime.data);

    this.logger.info(`Delete ${anime.data.data.id}`);
  }
}
