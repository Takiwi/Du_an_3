import { Inject, Injectable } from '@nestjs/common';
import { CreateAnimeInput } from './anime.contract';
import { Anime } from '@domain/entities/anime/anime.entity';
import { err, ok, Result } from 'neverthrow';
import { AppError } from '@packages/pattern';
import {
  ANIME_REPOSITORY,
  type IAnimeRepository,
} from '@domain/repositories/IAnime.repository';
import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';

@Injectable()
export class CreateAnimeUseCase {
  constructor(
    @Inject(ANIME_REPOSITORY)
    private readonly animeRepository: IAnimeRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
  ) {}

  async execute(dto: CreateAnimeInput): Promise<Result<Anime, AppError>> {
    const rawAnime = Anime.create(dto);

    if (rawAnime.isErr()) {
      return err(rawAnime.error);
    }

    // check if the anime already exists; if not, add the new anime
    const result = await this.unitOfWork.runInTransaction(async () => {
      const anime = rawAnime.value;
      const result = await this.animeRepository.findByUnique(
        anime.getTitle(),
        anime.getReleaseSchedule().getSeason(),
        anime.getAuthor(),
        anime.getStudio(),
      );

      if (result.isErr()) return err(result.error);

      return await this.animeRepository.insertAnime(anime, dto.description);
    });

    if (result.isErr()) return err(result.error);

    return ok(rawAnime.value);
  }
}
