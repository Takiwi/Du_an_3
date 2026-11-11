import { IAnimeSearch } from '@application/ports/IAnimeSearch.port';
import { Anime } from '@domain/entities/anime/anime.entity';
import { AnimeId } from '@domain/value-objects/animeId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { lastValueFrom } from 'rxjs';

@Injectable()
export class AnimeSearch implements IAnimeSearch {
  constructor(
    @Inject('ANIME_SERVICE_RABBITMQ') private readonly rabbitMQ: ClientProxy,
  ) {}

  index(anime: Anime): Promise<void> {
    throw new Error('Method not implemented.');
  }

  remove(animeId: AnimeId): Promise<void> {
    throw new Error('Method not implemented.');
  }

  async search(event: string, query: string): Promise<Anime[]> {
    return await lastValueFrom<Anime[]>(this.rabbitMQ.send(event, query));
  }

  checkDuplicate(title: string): Promise<Anime[]> {
    throw new Error('Method not implemented.');
  }
}
