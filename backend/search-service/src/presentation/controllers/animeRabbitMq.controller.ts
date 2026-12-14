import { Controller, Inject } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import {
  ANIME_SERVICE_EVENT,
  createdAnimeEvent,
  type CreatedAnimeEvent,
  deletedAnimeEvent,
  type DeletedAnimeEvent,
  RabbitMqService,
  SEARCH_ANIME_TOPOLOGY,
  updatedAnimeEvent,
  type UpdatedAnimeEvent,
} from '@packages/messaging';
import { LOGGER_TOKEN } from '@packages/logging';
import type { ILogger } from '@packages/logging';
import { AnimeService } from 'src/infrastructure/services/anime.service';

@Controller()
export class AnimeRabbitMqController {
  constructor(
    private readonly animeService: AnimeService,
    @Inject(LOGGER_TOKEN) private readonly logger: ILogger,
    private readonly rabbitMqService: RabbitMqService,
  ) {}

  @EventPattern(ANIME_SERVICE_EVENT.ANIME_CREATED)
  async animeCreated(
    @Payload() data: CreatedAnimeEvent,
    @Ctx() context: RmqContext,
  ) {
    const anime = createdAnimeEvent.safeParse(data);

    if (anime.error) {
      this.rabbitMqService.sendToDlq(
        context,
        SEARCH_ANIME_TOPOLOGY.dlqQueue,
        'Invalid ANIME_CREATED payload',
      );
      return;
    }

    try {
      await this.rabbitMqService.runWithTimeout(
        () => this.animeService.indexAnime(anime.data),
        undefined,
        ANIME_SERVICE_EVENT.ANIME_CREATED,
      );

      this.rabbitMqService.ack(context);
      this.logger.info(`Create ${anime.data.data.id}`);
    } catch (error) {
      this.logger.error(
        `Failed to index anime ${anime.data.data.id}: ${error instanceof Error ? error.message : String(error)}`,
      );
      this.rabbitMqService.handleRetryOrDlq(
        context,
        SEARCH_ANIME_TOPOLOGY,
        error,
      );
    }
  }

  @EventPattern(ANIME_SERVICE_EVENT.ANIME_UPDATED)
  async animeUpdated(
    @Payload() data: UpdatedAnimeEvent,
    @Ctx() context: RmqContext,
  ) {
    const anime = updatedAnimeEvent.safeParse(data);

    if (anime.error) {
      this.rabbitMqService.sendToDlq(
        context,
        SEARCH_ANIME_TOPOLOGY.dlqQueue,
        'Invalid ANIME_UPDATED payload',
      );
      return;
    }

    try {
      await this.rabbitMqService.runWithTimeout(
        () => this.animeService.updateAnime(anime.data),
        undefined,
        ANIME_SERVICE_EVENT.ANIME_UPDATED,
      );

      this.rabbitMqService.ack(context);
      this.logger.info(`Update ${anime.data.data.id}`);
    } catch (error) {
      this.logger.error(
        `Failed to update anime ${anime.data.data.id}: ${error instanceof Error ? error.message : String(error)}`,
      );
      this.rabbitMqService.handleRetryOrDlq(
        context,
        SEARCH_ANIME_TOPOLOGY,
        error,
      );
    }
  }

  @EventPattern(ANIME_SERVICE_EVENT.ANIME_DELETED)
  async animeDeleted(
    @Payload() data: DeletedAnimeEvent,
    @Ctx() context: RmqContext,
  ) {
    const anime = deletedAnimeEvent.safeParse(data);

    if (anime.error) {
      this.rabbitMqService.sendToDlq(
        context,
        SEARCH_ANIME_TOPOLOGY.dlqQueue,
        'Invalid ANIME_DELETED payload',
      );
      return;
    }

    try {
      await this.rabbitMqService.runWithTimeout(
        () => this.animeService.deleteAnime(anime.data),
        undefined,
        ANIME_SERVICE_EVENT.ANIME_DELETED,
      );

      this.rabbitMqService.ack(context);
      this.logger.info(`Delete ${anime.data.data.id}`);
    } catch (error) {
      this.logger.error(
        `Failed to delete anime ${anime.data.data.id}: ${error instanceof Error ? error.message : String(error)}`,
      );
      this.rabbitMqService.handleRetryOrDlq(
        context,
        SEARCH_ANIME_TOPOLOGY,
        error,
      );
    }
  }
}
