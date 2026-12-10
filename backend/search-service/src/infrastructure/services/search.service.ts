import { Client } from '@elastic/elasticsearch';
import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  AnimeResults,
  AnimeSearchQuery,
  ISearch,
} from 'src/application/ports/ISearch.port';

interface AnimeDocumentSource {
  id?: string;
  title?: string;
  authors?: string[];
  studios?: string[];
  releaseDate?: string | Date | null;
  season?: string;
  categories?: string[];
  status?: string;
  type?: string;
  views?: number;
  rating?: number;
  poster?: string | null;
}

@Injectable()
export class AnimeSearchService implements OnModuleInit, ISearch {
  private index!: string;
  private RESULT_SORT: Record<
    AnimeSearchQuery['sort'],
    Record<string, 'asc' | 'desc'>[]
  > = {
    newest: [{ releaseDate: 'desc' }],
    oldest: [{ releaseDate: 'asc' }],
    popular: [{ views: 'desc' }],
    rating: [{ rating: 'desc' }],
  };

  constructor(
    @Inject('ELASTICSEARCH_CLIENT')
    private readonly client: Client,
    private readonly configService: ConfigService,
  ) {}

  async anime(query: AnimeSearchQuery): Promise<AnimeResults> {
    const filters: Record<string, unknown>[] = [];

    if (query.season) {
      filters.push({ term: { season: query.season } });
    }

    if (query.status) {
      filters.push({ term: { status: query.status } });
    }

    if (query.type) {
      filters.push({ term: { type: query.type } });
    }

    if (query.releaseYear) {
      filters.push({
        range: {
          releaseDate: {
            gte: `${query.releaseYear}-01-01T00:00:00.000Z`,
            lte: `${query.releaseYear}-12-31T23:59:59.999Z`,
          },
        },
      });
    }

    if (query.author?.length) {
      const authors = query.author.map((author) => ({
        term: { authors: author },
      }));

      filters.push(...authors);
    }

    if (query.studio?.length) {
      const studios = query.studio.map((studio) => ({
        term: { studios: studio },
      }));

      filters.push(...studios);
    }

    if (query.categories?.length) {
      const categories = query.categories.map((category) => ({
        term: { categories: category },
      }));

      filters.push(...categories);
    }

    const must = query.title
      ? [
          {
            bool: {
              should: [
                { match: { title: { query: query.title, fuzziness: 'AUTO' } } },
                { match_phrase_prefix: { title: query.title } },
                {
                  wildcard: {
                    'title.keyword': {
                      value: `*${query.title}*`,
                      case_insensitive: true,
                    },
                  },
                },
              ],
              minimum_should_match: 1,
            },
          },
        ]
      : [{ match_all: {} }];

    const results = await this.client.search<AnimeDocumentSource>({
      index: this.index,
      from: (query.page - 1) * query.limit,
      size: query.limit,
      query: {
        bool: {
          must,
          filter: filters,
        },
      },
      sort: this.RESULT_SORT[query.sort] ?? this.RESULT_SORT.newest,
    });

    const total =
      typeof results.hits.total === 'number'
        ? results.hits.total
        : (results.hits.total?.value ?? 0);

    return {
      total,
      items: results.hits.hits.map((hit) => {
        const source = hit._source ?? {};
        const parsedDate = source.releaseDate
          ? new Date(source.releaseDate)
          : null;
        const releaseYear =
          parsedDate && !Number.isNaN(parsedDate.getTime())
            ? parsedDate.getFullYear()
            : null;

        return {
          id: hit._id ?? source.id ?? '',
          title: source.title ?? '',
          author: source.authors ?? [],
          studio: source.studios ?? [],
          releaseYear,
          season: source.season ?? '',
          categories: source.categories ?? [],
          status: source.status ?? '',
          type: source.type ?? '',
          views: source.views ?? 0,
          rating: source.rating ?? 0,
          poster: source.poster ?? null,
        };
      }),
    };
  }

  onModuleInit() {
    this.index = this.configService.getOrThrow<string>(
      'elasticsearch.animeIndex',
    );
  }
}
