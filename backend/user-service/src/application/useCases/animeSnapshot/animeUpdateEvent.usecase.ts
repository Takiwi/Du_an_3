import { FullAnime } from '@domain/entities/animeSnapshot/anime.contract';
import {
  ANIME_SNAPSHOT_REPOSITORY,
  type IAnimeSnapshotRepository,
} from '@domain/repositories/IAnimeSnapshot.repository';
import { AnimeId } from '@domain/value-objects/animeId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { err, ok } from 'neverthrow';

export type AnimeUpdateInput = Partial<FullAnime> & { id: string };

@Injectable()
export class AnimeUpdateEventUseCase {
  constructor(
    @Inject(ANIME_SNAPSHOT_REPOSITORY)
    private readonly animeSnapshotRepository: IAnimeSnapshotRepository,
  ) {}

  async execute(input: AnimeUpdateInput) {
    // 1. Check anime snapshot exists (only bookmarked anime exist here)
    const animeId = AnimeId.reconstitute(input.id);
    const anime = await this.animeSnapshotRepository.findById(animeId);

    if (!anime) return ok(0);

    // 2. Extract poster AssetId if event carries object path "images/poster/<uuid>/"
    let normalizedPoster = input.poster;
    if (
      typeof normalizedPoster === 'string' &&
      normalizedPoster.startsWith('images/poster/')
    ) {
      normalizedPoster = normalizedPoster.split('/')[2] ?? null;
    }

    // 3. Update anime snapshot
    const newAnime = anime.update({
      title: input.title,
      poster: normalizedPoster,
      updateAt: input.updateAt ?? new Date(),
    });

    if (newAnime.isErr()) return err(newAnime.error);

    const count = await this.animeSnapshotRepository.updateAnime(
      newAnime.value,
    );

    return ok(count);
  }
}
