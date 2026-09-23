import { Controller } from '@nestjs/common';
import {
  Ctx,
  MessagePattern,
  Payload,
  RmqContext,
} from '@nestjs/microservices';
import {
  CreateAnimeEventSchema,
  type CreatedAnimeEvent,
} from '@packages/contracts';
import { AnimeSearchService } from 'src/services/anime-search.service';

@Controller()
export class AnimeRabbitMqController {
  constructor(private readonly animeSearchService: AnimeSearchService) {}

  @MessagePattern('anime.created')
  async animeCreated(
    @Payload() data: CreatedAnimeEvent, // It still defaults to a JSON string instead of the configured data type.
    @Ctx() context: RmqContext,
  ) {
    const originalMsg = context.getMessage();
    const channel = context.getChannelRef();

    const anime = CreateAnimeEventSchema(data.eventId, data.event).safeParse(
      data,
    );

    if (anime.error) {
      channel.nack(originalMsg);
      return;
    }

    await this.animeSearchService.indexAnime(anime.data);
  }
}
