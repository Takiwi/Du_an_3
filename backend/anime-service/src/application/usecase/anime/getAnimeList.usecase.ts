import {
  ANIME_REPOSITORY,
  type IAnimeRepository,
} from '@domain/repositories/IAnime.repository';
import { Inject, Injectable } from '@nestjs/common';
import { GetAnimeListInput } from './anime.contract';
import { err, ok, Result } from 'neverthrow';
import { AppError } from '@packages/pattern';
import { Anime } from '@domain/entities/anime/anime.entity';
import { GetListOutput } from '@packages/api-docs';

@Injectable()
export class GetAnimeListUseCase {
  constructor(
    @Inject(ANIME_REPOSITORY)
    private readonly animeRepository: IAnimeRepository,
  ) {}

  async execute(
    input: GetAnimeListInput,
  ): Promise<Result<GetListOutput<Anime>, AppError>> {
    // 1. create default value
    if (input.limit && input.limit <= 0) {
      return err(
        new AppError('INVALID_LIMIT', `Limit ${input.limit} is invalid`),
      );
    }

    if (input.page && input.page < 0) {
      return err(new AppError('INVALID_PAGE', `Page ${input.page} is invalid`));
    }

    const limit = input.limit ? Number(input.limit) : 10;
    const page = input.page ? Number(input.page) : 1;

    const animeListQuery = {
      ...input,
      page,
      limit,
    };

    // 2. get anime list
    const animeList = await this.animeRepository.getAnimeList(animeListQuery);

    return ok({
      items: animeList.items,
      pagination: {
        limit,
        page,
        total: animeList.total,
        totalPages: Math.ceil(animeList.total / limit),
      },
    });
  }
}
