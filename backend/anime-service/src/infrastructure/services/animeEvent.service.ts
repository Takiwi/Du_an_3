import { IAnimeEvent } from '@application/ports/IAnimeEvent.port';
import { Anime } from '@domain/entities/anime/anime.entity';
import { animeEventMapper } from '@infrastructure/mappers/animeEvent.mapper';
import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

@Injectable()
export class AnimeEventService implements IAnimeEvent {
  constructor(@Inject('ANIME_EVENT') private readonly rabbitMQ: ClientProxy) {}

  updated(anime: Anime, description: string) {
    const data = animeEventMapper('anime.updated', anime, description);

    this.rabbitMQ.emit(data.event, data);
  }

  deleted(animeId: string) {
    this.rabbitMQ.emit('anime.deleted', animeId);
  }

  created(anime: Anime, description: string) {
    const data = animeEventMapper('anime.created', anime, description);

    this.rabbitMQ.emit(data.event, data);
  }
}
