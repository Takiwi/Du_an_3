import {
  ANIME_REPOSITORY,
  AnimeConfirmOutput,
  type IAnimeRepository,
} from '@domain/repositories/IAnime.repository';
import { AnimeId } from '@domain/value-objects/animeId.vo';
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class AnimeConfirmUseCase {
  constructor(
    @Inject(ANIME_REPOSITORY)
    private readonly animeRepository: IAnimeRepository,
  ) {}

  async execute(animeId: string): Promise<AnimeConfirmOutput | null> {
    // 1. get anime update at for snapshot
    const id = AnimeId.reconstitute(animeId);

    const anime = await this.animeRepository.getAnimeSnapshot(id);

    return anime;
  }
}
