import { Anime } from '@domain/entities/anime/anime.entity';
import {
  ANIME_REPOSITORY,
  IAnimeRepository,
} from '@domain/repositories/IAnime.repository';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import { UpdateAnimeInput } from './anime.contract';
import { AnimeId } from '@domain/value-objects/animeId.vo';

@Injectable()
export class UpdateAnimeUseCase {
  constructor(
    @Inject(ANIME_REPOSITORY)
    private readonly animeRepository: IAnimeRepository,
  ) {}

  async execute(input: UpdateAnimeInput): Promise<Result<Anime, AppError>> {
    const animeId = AnimeId.create(input.id);

    if (animeId.isErr()) return err(animeId.error);

    const anime = await this.animeRepository.findById(animeId.value);

    if (!anime) {
      return err(
        new AppError('ANIME_NOT_FOUND', `Anime ${input.id} is not found`),
      );
    }

    return ok(anime);
  }
}
