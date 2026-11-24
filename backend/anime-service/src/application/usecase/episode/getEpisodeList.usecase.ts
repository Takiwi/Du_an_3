import {
  EPISODE_REPOSITORY,
  type IEpisodeRepository,
} from '@domain/repositories/IEpisode.repository';
import { Inject, Injectable } from '@nestjs/common';
import { GetEpisodeListInput } from './episode.contract';
import { AnimeId } from '@domain/value-objects/animeId.vo';
import {
  ANIME_REPOSITORY,
  type IAnimeRepository,
} from '@domain/repositories/IAnime.repository';
import { err, ok, Result } from 'neverthrow';
import { AppError } from '@packages/pattern';
import { GetListOutput } from '@packages/api-docs';
import { Episode } from '@domain/entities/episode/episode.entity';

@Injectable()
export class GetEpisodeListUseCase {
  constructor(
    @Inject(EPISODE_REPOSITORY)
    private readonly episodeRepository: IEpisodeRepository,
    @Inject(ANIME_REPOSITORY)
    private readonly animeRepository: IAnimeRepository,
  ) {}

  async execute(
    input: GetEpisodeListInput,
  ): Promise<Result<GetListOutput<Episode>, AppError>> {
    // 1. create default value
    if (input.limit && input.limit <= 0) {
      return err(
        new AppError('INVALID_LIMIT', `Limit ${input.limit} is invalid`),
      );
    }

    if (input.page && input.page < 0) {
      return err(new AppError('INVALID_PAGE', `Page ${input.page} is invalid`));
    }

    const limit = input.limit ?? 10;
    const page = input.page ?? 1;

    // 2. check anime
    const animeId = AnimeId.create(input.animeId);
    if (animeId.isErr()) return err(animeId.error);

    const anime = await this.animeRepository.findById(animeId.value);

    if (!anime) {
      return err(
        new AppError('ANIME_NOT_FOUND', `Anime ${input.animeId} is not found`),
      );
    }

    // 3. get episodes
    const items = await this.episodeRepository.getEpisodeList(
      anime.getId().toString(),
      limit,
      page,
    );

    return ok({
      items: items.items,
      pagination: {
        limit,
        page,
        total: items.total,
        totalPages: Math.ceil(items.total / limit),
      },
    });
  }
}
