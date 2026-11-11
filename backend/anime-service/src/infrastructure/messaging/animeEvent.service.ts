import { IAnimeEvent } from '@application/ports/IAnimeEvent.port';
import { Anime } from '@domain/entities/anime/anime.entity';
import { AnimeEvent } from '@infrastructure/mappers/animeEvent.mapper';
import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

@Injectable()
export class AnimeEventService implements IAnimeEvent {
  constructor(
    @Inject('ANIME_SERVICE_RABBITMQ') private readonly rabbitMQ: ClientProxy,
  ) {}

  updated(anime: Anime, categoriesName: string[]) {
    const data = AnimeEvent.updatedAnimeEventMapper(
      anime,
      categoriesName,
      anime.getDescription()?.getValue(),
    );

    this.rabbitMQ.emit(data.event, data);
  }

  deleted(animeId: string) {
    const data = AnimeEvent.deletedAnimeEventMapper(animeId);

    this.rabbitMQ.emit(data.event, data);
  }

  created(anime: Anime, categoriesName: string[], description: string | null) {
    const data = AnimeEvent.createdAnimeEventMapper(
      anime,
      categoriesName,
      description,
    );

    this.rabbitMQ.emit(data.event, data);
  }
}
