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
    // 1. check business rule
    const rawAnime = Anime.create({ ...dto });

    if (rawAnime.isErr()) {
      return err(rawAnime.error);
    }

    // 2. check anime in database
    const anime = rawAnime.value;
    const isExists = await this.animeRepository.findByUnique(
      anime.getTitle(),
      anime.getReleaseSchedule().getSeason(),
      anime.getAuthor(),
      anime.getStudio(),
    );

    if (isExists) {
      return err(new AppError('ANIME_ALREADY_EXIST', 'Anime already exists'));
    }

    // 3. insert anime
    await this.unitOfWork.runInTransaction(async () => {
      await this.animeRepository.insertAnime(anime);
    });

    return ok(rawAnime.value);
  }
}
