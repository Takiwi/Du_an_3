import {
  ANIME_REPOSITORY,
  type IAnimeRepository,
} from '@domain/repositories/IAnime.repository';
import { Inject, Injectable } from '@nestjs/common';
import { GetAnimeListInput } from './anime.contract';

@Injectable()
export class GetAnimeListUseCase {
  constructor(
    @Inject(ANIME_REPOSITORY)
    private readonly animeRepository: IAnimeRepository,
  ) {}

  async execute(input: GetAnimeListInput) {
    // 1. get anime list
    const animeList = await this.animeRepository.getAnimeList(
      input.season,
      input.year,
      input.category,
      input.status,
      input.page,
      input.limit,
      input.sort,
    );

    return animeList;
  }
}
