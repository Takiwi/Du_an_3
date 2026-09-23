import { Inject, Injectable } from '@nestjs/common';
import { CreateAnimeInput } from './anime.contract';
import { Anime } from '@domain/entities/anime/anime.entity';
import { err, ok, Result } from 'neverthrow';
import { AppError } from '@packages/pattern';
import {
  ANIME_REPOSITORY,
  IAnimeRepository,
} from '@domain/repositories/IAnime.repository';
import {
  IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import {
  ANIME_EVENT_TOKEN,
  IAnimeEvent,
} from '@application/ports/IAnimeEvent.port';

@Injectable()
export class CreateAnimeUseCase {
  constructor(
    @Inject(ANIME_REPOSITORY)
    private readonly animeRepository: IAnimeRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
    @Inject(ANIME_EVENT_TOKEN)
    private readonly animeEvent: IAnimeEvent,
  ) {}

  async execute(dto: CreateAnimeInput): Promise<Result<Anime, AppError>> {
    const anime = Anime.create(dto);

    if (anime.isErr()) {
      return err(anime.error);
    }

    // check if the anime already exists; if not, add the new anime
    const result = await this.unitOfWork.runInTransaction(async () => {
      return await this.animeRepository.isExistsOrInsert(
        anime.value,
        dto.description,
      );
    });

    if (result.isErr()) return err(result.error);

    this.animeEvent.created(anime.value, dto.description);

    return ok(anime.value);
  }
}
