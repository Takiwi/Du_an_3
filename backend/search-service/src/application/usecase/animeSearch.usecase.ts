import { Inject, Injectable } from '@nestjs/common';
import { type ISearch, SEARCH_TOKEN } from '../ports/ISearch.port';
import { Anime, AnimeSearchInput } from './search.contract';
import { GetListOutput } from '@packages/api-docs';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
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

  async execute(
    query: AnimeSearchInput,
  ): Promise<Result<GetListOutput<Anime>, AppError>> {
    if (
      query.page !== undefined &&
      (!Number.isInteger(query.page) || query.page <= 0)
    ) {
      return err(
        new AppError(
          'INVALID_PAGE',
          'Page number must be a integer and greater than to 0',
        ),
      );
    }

    if (
      query.limit !== undefined &&
      (!Number.isInteger(query.limit) || query.limit <= 0)
    ) {
      return err(
        new AppError(
          'INVALID_LIMIT',
          'Limit number must be a integer and greater than to 0',
        ),
      );
    }

    if (
      query.releaseYear !== undefined &&
      (query.releaseYear === null ||
        !Number.isInteger(query.releaseYear) ||
        query.releaseYear < 1900)
    ) {
      return err(
        new AppError(
          'INVALID_RELEASE_YEAR',
          'Release year must be a integer and greater or equal than to 1900',
        ),
      );
    }

    const defaultPage = query.page ?? 1;
    const defaultLimit = query.limit ? Math.min(query.limit, 100) : 10;
    const defaultSort = query.sort ?? 'newest';

    const anime = await this.search.anime({
      title: this.normalizeString(query.title),
      season: this.normalizeString(query.season),
      status: this.normalizeString(query.status),
      type: this.normalizeString(query.type),
      releaseYear: query.releaseYear,
      author: this.normalizeStringArray(query.author),
      studio: this.normalizeStringArray(query.studio),
      categories: this.normalizeStringArray(query.categories),
      limit: defaultLimit,
      page: defaultPage,
      sort: defaultSort,
    });

    return ok({
      items: anime.items,
      pagination: {
        limit: defaultLimit,
        page: defaultPage,
        total: anime.total,
        totalPages: anime.total > 0 ? Math.ceil(anime.total / defaultLimit) : 0,
      },
    });
  }
}
