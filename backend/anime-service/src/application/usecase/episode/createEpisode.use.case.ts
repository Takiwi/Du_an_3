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
    const animeId = AnimeId.create(input.animeId);

    if (animeId.isErr()) return err(animeId.error);

    // 1. get last episode number
    const lastEpisode = await this.episodeRepository.last(animeId.value);

    // 2. check business rule
    const episode = Episode.create({
      title: input.title,
      videoMediaId: null,
      duration: null,
      episodeNumber: lastEpisode ? lastEpisode + 1 : 1,
      status: null,
      id: null,
    });

    if (episode.isErr()) return err(episode.error);

    // 3. get anime type
    const anime = await this.animeRepository.findById(animeId.value);

    if (!anime)
      return err(
        new AppError('ANIME_NOT_FOUND', `Anime ${input.animeId} is not found`),
      );

    const animeType = anime.getType();

    // 4. check episode number
    let isExisted: Episode | null;

    if (animeType === 'MOVIE') {
      // movie only have one episode
      isExisted = await this.episodeRepository.findByAnimeIdAndEpisodeNumber(
        animeId.value,
        1,
      );

      if (isExisted !== null) {
        return err(
          new AppError(
            'INVALID_EPISODE',
            `Invalid Episode - animeId: ${input.animeId}, current episode number: ${isExisted.getEpisodeNumber()}`,
          ),
        );
      }
    }

    // 5. insert episode
    await this.unitOfWork.runInTransaction(async () => {
      await this.episodeRepository.insertEpisode(episode.value, animeId.value);
    });

    return ok(episode.value);
  }
}
