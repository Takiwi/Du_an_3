import { Anime } from '@domain/entities/anime/anime.entity';
import {
  ANIME_REPOSITORY,
  type IAnimeRepository,
} from '@domain/repositories/IAnime.repository';
import { AnimeId } from '@domain/value-objects/animeId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import { ApplicationErrorCode } from '@application/errors/application.error';

@Injectable()
export class AnimeDetailsUseCase {
  constructor(
    @Inject(ANIME_REPOSITORY)
    private readonly animeRepository: IAnimeRepository,
  ) {}

  async execute(animeId: string): Promise<Result<Anime, AppError>> {
    // 1. check id
    const id = AnimeId.create(animeId);

    if (id.isErr()) return err(id.error);

    // 2. check and get anime info
    const anime = await this.animeRepository.findById(id.value);

    if (!anime) {
      return err(
        new AppError(
          ApplicationErrorCode.ANIME_NOT_FOUND,
          `Anime ${animeId} not found`,
        ),
      );
    }

    // 3. get image

    return ok(anime);
  }
}
