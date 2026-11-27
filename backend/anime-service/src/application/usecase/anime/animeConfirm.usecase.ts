import {
  ANIME_REPOSITORY,
  type IAnimeRepository,
} from '@domain/repositories/IAnime.repository';
import { AnimeId } from '@domain/value-objects/animeId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { FindByAnimeIdResponse, Timestamp } from '@packages/grpc';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

@Injectable()
export class AnimeConfirmUseCase {
  constructor(
    @Inject(ANIME_REPOSITORY)
    private readonly animeRepository: IAnimeRepository,
  ) {}

  async execute(id: string): Promise<Result<FindByAnimeIdResponse, AppError>> {
    const animeId = AnimeId.create(id);
    if (animeId.isErr()) return err(animeId.error);

    const result = await this.animeRepository.getAnimeSnapshot(animeId.value);

    if (!result) {
      return err(new AppError('ANIME_NOT_FOUND', `Anime (${id}) is not found`));
    }

    const updateAtMs = result.updateAt?.getTime();
    const updateAt: Timestamp | undefined =
      updateAtMs !== undefined
        ? {
            seconds: Math.floor(updateAtMs / 1000),
            nanos: (updateAtMs % 1000) * 1e6,
          }
        : undefined;

    return ok({
      title: result.title,
      poster: result.poster,
      updateAt,
    });
  }
}
