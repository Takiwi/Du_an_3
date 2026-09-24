import {
  ANIME_EVENT_TOKEN,
  type IAnimeEvent,
} from '@application/ports/IAnimeEvent.port';
import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import {
  ANIME_REPOSITORY,
  type IAnimeRepository,
} from '@domain/repositories/IAnime.repository';
import { AnimeId } from '@domain/value-objects/animeId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

@Injectable()
export class DeleteAnimeUseCase {
  constructor(
    @Inject(ANIME_REPOSITORY)
    private readonly animeRepository: IAnimeRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
    @Inject(ANIME_EVENT_TOKEN)
    private readonly animeEvent: IAnimeEvent,
  ) {}

  async execute(id: string): Promise<Result<void, AppError>> {
    // is anime exists
    const animeId = AnimeId.create(id);

    if (animeId.isErr()) return err(animeId.error);

    const anime = await this.animeRepository.findById(animeId.value);

    if (!anime)
      return err(new AppError('ANIME_NOT_FOUND', `Anime ${id} is not found`));

    // delete anime and anime relation
    const result = await this.unitOfWork.runInTransaction(async () => {
      return await this.animeRepository.deleteAnimeById(animeId.value);
    });

    if (result.isErr()) return err(result.error);

    this.animeEvent.deleted(anime.getId().toString());

    return ok();
  }
}
