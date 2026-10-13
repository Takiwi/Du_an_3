import { Episode } from '@domain/entities/episode/episode.entity';
import {
  EPISODE_REPOSITORY,
  type IEpisodeRepository,
} from '@domain/repositories/IEpisode.repository';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import { CreateEpisodeInput } from './episode.contract';
import { AnimeId } from '@domain/value-objects/animeId.vo';
import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import {
  ANIME_REPOSITORY,
  type IAnimeRepository,
} from '@domain/repositories/IAnime.repository';

@Injectable()
export class CreateEpisodeUseCase {
  constructor(
    @Inject(ANIME_REPOSITORY)
    private readonly animeRepository: IAnimeRepository,
    @Inject(EPISODE_REPOSITORY)
    private readonly episodeRepository: IEpisodeRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
  ) {}

  async execute(input: CreateEpisodeInput): Promise<Result<Episode, AppError>> {
    // check api has episode number
    if (!input.episodeNumber) {
      const animeId = AnimeId.create(input.animeId);

      if (animeId.isErr()) return err(animeId.error);
      const lastEpisode = await this.episodeRepository.last(animeId.value);

      input.episodeNumber = lastEpisode ? lastEpisode + 1 : 1;
    }

    const combined = Result.combine([
      AnimeId.create(input.animeId),
      Episode.create({
        title: input.title,
        duration: input.duration,
        videoMediaId: null,
        episodeNumber: input.episodeNumber,
        status: null,
      }),
    ]);

    if (combined.isErr()) return err(combined.error);

    const [animeId, episode] = combined.value;

    // get anime type
    const anime = await this.animeRepository.findById(animeId);

    if (!anime)
      return err(
        new AppError('ANIME_NOT_FOUND', `Anime ${input.animeId} is not found`),
      );

    const animeType = anime.getType();

    // check episode number
    let isExisted: Result<Episode | null, AppError>;

    if (animeType === 'MOVIE') {
      // movie only have one episode
      isExisted = await this.episodeRepository.findByAnimeIdAndEpisodeNumber(
        animeId,
        1,
      );
    } else {
      isExisted = await this.episodeRepository.findByAnimeIdAndEpisodeNumber(
        animeId,
        episode.getEpisodeNumber(),
      );
    }

    if (isExisted) {
      return err(
        new AppError(
          'INVALID_EPISODE',
          `Invalid Episode - animeId: ${input.animeId}, episode number: ${input.episodeNumber}`,
        ),
      );
    }

    // insert episode
    const result = await this.unitOfWork.runInTransaction(async () => {
      return await this.episodeRepository.insertEpisode(episode, animeId);
    });

    if (result.isErr()) return err(result.error);

    return ok(episode);
  }
}
