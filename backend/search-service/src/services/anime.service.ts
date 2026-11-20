import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import {
  CreatedAnimeEvent,
  DeletedAnimeEvent,
  UpdatedAnimeEvent,
} from '@packages/messaging';
import { ConfigService } from '@nestjs/config';
import { Client } from '@elastic/elasticsearch';

@Injectable()
export class AnimeService implements OnModuleInit {
  private index!: string;

  constructor(
    @Inject('ELASTICSEARCH_CLIENT')
    private readonly client: Client,
    private readonly configService: ConfigService,
  ) {}

  async onModuleInit() {
    this.index = this.configService.getOrThrow<string>(
      'elasticsearch.animeIndex',
    );

    await this.createIndex();
  }

  async createIndex() {
    const exists = await this.client.indices.exists({ index: this.index });

    if (exists) {
      return;
    }

    await this.client.indices.create({
      index: this.index,
      mappings: {
        properties: {
          id: {
            type: 'keyword',
          },
          title: {
            type: 'text',
            fields: {
              keyword: {
                type: 'keyword',
              },
            },
          },
          authors: {
            type: 'keyword',
          },
          studios: {
            type: 'keyword',
          },
          categories: {
            type: 'keyword',
          },
          releaseDate: {
            type: 'date',
          },
          status: {
            type: 'keyword',
          },
          type: {
            type: 'keyword',
          },
          season: {
            type: 'keyword',
          },
          rating: {
            type: 'float',
          },
          views: {
            type: 'integer',
          },
          poster: {
            type: 'keyword',
          },
        },
      },
    });
  }

  async indexAnime(anime: CreatedAnimeEvent) {
    const { id, ...animeWithoutId } = anime.data;

    await this.client.index({
      index: this.index,
      id: id,
      document: {
        id,
        ...animeWithoutId,
      },
    });

    await this.client.indices.refresh({
      index: this.index,
    });
  }

  async updateAnime(anime: UpdatedAnimeEvent) {
    const { id, ...animeWithoutId } = anime.data;

    await this.client.update({
      index: this.index,
      id: id,
      doc: animeWithoutId,
    });

    await this.client.indices.refresh({
      index: this.index,
    });
  }

  async deleteAnime(anime: DeletedAnimeEvent) {
    await this.client.delete({
      index: this.index,
      id: anime.data.id,
    });

    await this.client.indices.refresh({
      index: this.index,
    });
  }

  async searchAnime(keyword: string) {
    const results = await this.client.search({
      index: this.index,

      query: {
        multi_match: {
          query: keyword,
          fields: ['title^3', 'authors', 'studios', 'categories'],
        },
      },
    });

    return results.hits.hits;
  }
}
