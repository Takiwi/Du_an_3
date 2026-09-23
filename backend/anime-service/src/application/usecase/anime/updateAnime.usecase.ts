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
import {
  IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import {
  ANIME_EVENT_TOKEN,
  IAnimeEvent,
} from '@application/ports/IAnimeEvent.port';

@Injectable()
export class UpdateAnimeUseCase {
  constructor(
    @Inject(ANIME_REPOSITORY)
    private readonly animeRepository: IAnimeRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
    @Inject(ANIME_EVENT_TOKEN)
    private readonly animeEvent: IAnimeEvent,
  ) {}

  async execute(input: UpdateAnimeInput): Promise<Result<Anime, AppError>> {
    // is anime existed
    const animeId = AnimeId.create(input.id);

    if (animeId.isErr()) return err(animeId.error);

    const anime = await this.animeRepository.findById(animeId.value);

    if (!anime) {
      return err(
        new AppError('ANIME_NOT_FOUND', `Anime ${input.id} is not found`),
      );
    }

    // check business logic
    const updateAnime = anime.update(input);

    if (updateAnime.isErr()) return err(updateAnime.error);

    // update record
    const result = await this.unitOfWork.runInTransaction(async () => {
      return await this.animeRepository.updateAnime(
        updateAnime.value,
        input.description,
      );
    });

    if (result.isErr()) return err(result.error);

    this.animeEvent.updated(anime, input.description);

    return ok(anime);
  }
}
