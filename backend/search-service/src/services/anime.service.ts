import { Injectable, OnModuleInit } from '@nestjs/common';
import { ElasticsearchService } from './elasticsearch.service';
import {
  CreatedAnimeEvent,
  DeletedAnimeEvent,
  UpdatedAnimeEvent,
} from '@packages/contracts';

@Injectable()
export class AnimeService implements OnModuleInit {
  private readonly index = 'anime';

  constructor(private readonly elasticsearch: ElasticsearchService) {}

  async onModuleInit() {
    await this.createIndex();
  }

  async createIndex() {
    const client = this.elasticsearch.getClient();

    const exists = await client.indices.exists({ index: this.index });

    if (exists) {
      return;
    }

    await client.indices.create({
      index: this.index,
      mappings: {
        properties: {
          eventId: { type: 'keyword' },
          event: {
            type: 'keyword',
          },
          version: {
            type: 'integer',
          },
          data: {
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
              studio: {
                type: 'keyword',
              },
              categories: {
                type: 'keyword',
              },
              releaseDate: {
                type: 'date',
              },
              description: {
                type: 'text',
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
            },
          },
        },
      },
    });
  }

  async indexAnime(anime: CreatedAnimeEvent) {
    const client = this.elasticsearch.getClient();
    const { id, ...animeWithoutId } = anime.data;

    await client.index({
      index: this.index,
      id: id,
      document: animeWithoutId,
    });

    await client.indices.refresh({
      index: this.index,
    });
  }

  async updateAnime(anime: UpdatedAnimeEvent) {
    const client = this.elasticsearch.getClient();
    const { id, ...animeWithoutId } = anime.data;

    await client.update({
      index: this.index,
      id: id,
      doc: animeWithoutId,
    });
  }

  async deleteAnime(anime: DeletedAnimeEvent) {
    const client = this.elasticsearch.getClient();

    await client.delete({
      index: this.index,
      id: anime.data.id,
    });
  }

  async searchAnime(keyword: string) {
    const client = this.elasticsearch.getClient();

    const results = await client.search({
      index: this.index,

      query: {
        multi_match: {
          query: keyword,
          fields: ['data.title^3', 'data.description'],
        },
      },
    });

    return results.hits.hits;
  }
}
