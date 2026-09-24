import { IAnimeEvent } from '@application/ports/IAnimeEvent.port';
import { Anime } from '@domain/entities/anime/anime.entity';
import { EventMapper } from '@infrastructure/mappers/animeEvent.mapper';
import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

@Injectable()
export class AnimeEventService implements IAnimeEvent {
  constructor(@Inject('ANIME_EVENT') private readonly rabbitMQ: ClientProxy) {}

  updated(anime: Anime, categoriesName: string[], description: string) {
    const data = EventMapper.updatedAnimeEventMapper(
      'anime.updated',
      anime,
      categoriesName,
      description,
    );

    this.rabbitMQ.emit(data.event, data);
  }

  deleted(animeId: string) {
    const data = EventMapper.DeletedAnimeEventMapper(animeId, 'anime.deleted');

    this.rabbitMQ.emit(data.event, data);
  }

  created(anime: Anime, categoriesName: string[], description: string) {
    const data = EventMapper.createdAnimeEventMapper(
      'anime.created',
      anime,
      categoriesName,
      description,
    );

    this.rabbitMQ.emit(data.event, data);
  }
}
