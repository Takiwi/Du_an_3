import { Controller, Inject } from '@nestjs/common';
import {
  Ctx,
  MessagePattern,
  Payload,
  RmqContext,
} from '@nestjs/microservices';
import {
  CreatedAnimeEventSchema,
  UpdatedAnimeEventSchema,
  DeletedAnimeEventSchema,
  type UpdatedAnimeEvent,
  type CreatedAnimeEvent,
  type DeletedAnimeEvent,
} from '@packages/contracts';
import { LOGGER_TOKEN } from '@packages/logging';
import type { ILogger } from '@packages/logging';
import { AnimeService } from 'src/services/anime.service';

@Controller()
export class AnimeRabbitMqController {
  constructor(
    private readonly animeService: AnimeService,
    @Inject(LOGGER_TOKEN) private readonly logger: ILogger,
  ) {}

  @MessagePattern('anime.created')
  async animeCreated(
    @Payload() data: CreatedAnimeEvent, // It still defaults to a JSON string instead of the configured data type.
    @Ctx() context: RmqContext,
  ) {
    const originalMsg = context.getMessage();
    const channel = context.getChannelRef();

    const anime = CreatedAnimeEventSchema(data.eventId, data.event).safeParse(
      data,
    );

    if (anime.error) {
      channel.nack(originalMsg);
      return;
    }

    await this.animeService.indexAnime(anime.data);

    this.logger.info(`Create ${anime.data.data.id}`);
  }

  @MessagePattern('anime.updated')
  async animeUpdated(
    @Payload() data: UpdatedAnimeEvent,
    @Ctx() context: RmqContext,
  ) {
    const originalMsg = context.getMessage();
    const channel = context.getChannelRef();

    const anime = UpdatedAnimeEventSchema(data.eventId, data.event).safeParse(
      data,
    );

    if (anime.error) {
      channel.nack(originalMsg);
      return;
    }

    await this.animeService.updateAnime(anime.data);

    this.logger.info(`Update ${anime.data.data.id}`);
  }

  @MessagePattern('anime.deleted')
  async animeDeleted(
    @Payload() data: DeletedAnimeEvent,
    @Ctx() context: RmqContext,
  ) {
    const originalMsg = context.getMessage();
    const channel = context.getChannelRef();

    const anime = DeletedAnimeEventSchema(data.eventId, data.event).safeParse(
      data,
    );

    if (anime.error) {
      channel.nack(originalMsg);
      return;
    }

    await this.animeService.deleteAnime(anime.data);

    this.logger.info(`Delete ${anime.data.data.id}`);
  }
}
