import { IAnimeEvent } from '@application/ports/IAnimeEvent.port';
import { Anime } from '@domain/entities/anime/anime.entity';
import { animeEventMapper } from '@infrastructure/mappers/animeEvent.mapper';
import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { DeletedAnimeEventSchema } from '@packages/contracts';
import { randomUUID } from 'crypto';

@Injectable()
export class AnimeEventService implements IAnimeEvent {
  constructor(@Inject('ANIME_EVENT') private readonly rabbitMQ: ClientProxy) {}

  updated(anime: Anime, categoriesName: string[], description: string) {
    const data = animeEventMapper(
      'anime.updated',
      anime,
      categoriesName,
      description,
    );

    this.rabbitMQ.emit(data.event, data);
  }

  deleted(animeId: string) {
    const event = 'anime.deleted';
    const eventId = randomUUID();
    const data = DeletedAnimeEventSchema(eventId, event).parse({
      eventId,
      version: 1,
      event,
      data: { id: animeId },
    });

    this.rabbitMQ.emit(event, data);
  }

  created(anime: Anime, categoriesName: string[], description: string) {
    const data = animeEventMapper(
      'anime.created',
      anime,
      categoriesName,
      description,
    );

    this.rabbitMQ.emit(data.event, data);
  }
}
