import { Inject, Injectable } from '@nestjs/common';
import { type ISearch, SEARCH_TOKEN } from '../ports/ISearch.port';
import { Anime, AnimeSearchInput } from './search.contract';
import { GetListOutput } from '@packages/api-docs';

@Injectable()
export class AnimeSearchUseCase {
  constructor(@Inject(SEARCH_TOKEN) private readonly search: ISearch) {}

  private normalizeString(value?: string): string | undefined {
    if (typeof value !== 'string') return undefined;
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  }

  private normalizeStringArray(
    value?: string | string[],
  ): string[] | undefined {
    if (!value) return undefined;

    const rawItems = Array.isArray(value) ? value : value.split(',');
    const normalized = rawItems
      .filter((item): item is string => typeof item === 'string')
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    return normalized.length > 0 ? normalized : undefined;
  }

  async execute(query: AnimeSearchInput): Promise<GetListOutput<Anime>> {
    const parsedPage = Number(query.page);
    const parsedLimit = Number(query.limit);
    const parsedReleaseYear = Number(query.releaseYear);

    const defaultPage =
      Number.isInteger(parsedPage) && parsedPage >= 1 ? parsedPage : 1;
    const defaultLimit =
      Number.isInteger(parsedLimit) && parsedLimit >= 1
        ? Math.min(parsedLimit, 100)
        : 10;
    const releaseYear =
      Number.isInteger(parsedReleaseYear) && parsedReleaseYear >= 1900
        ? parsedReleaseYear
        : undefined;

    const anime = await this.search.anime({
      title: this.normalizeString(query.title),
      season: this.normalizeString(query.season),
      status: this.normalizeString(query.status),
      type: this.normalizeString(query.type),
      releaseYear,
      author: this.normalizeStringArray(query.author),
      studio: this.normalizeStringArray(query.studio),
      categories: this.normalizeStringArray(query.categories),
      limit: defaultLimit,
      page: defaultPage,
    });

    return {
      items: anime.items,
      pagination: {
        limit: defaultLimit,
        page: defaultPage,
        total: anime.total,
        totalPages: anime.total > 0 ? Math.ceil(anime.total / defaultLimit) : 0,
      },
    };
  }
}
