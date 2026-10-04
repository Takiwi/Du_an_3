import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import { Episode } from '@domain/entities/episode/episode.entity';
import {
  EPISODE_REPOSITORY,
  type IEpisodeRepository,
} from '@domain/repositories/IEpisode.repository';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import { UpdateEpisodeInput } from './episode.contract';
import { EpisodeId } from '@domain/value-objects/episodeId.vo';
import {
  ANIME_REPOSITORY,
  type IAnimeRepository,
} from '@domain/repositories/IAnime.repository';
import { AnimeId } from '@domain/value-objects/animeId.vo';

@Injectable()
export class UpdateEpisodeUseCase {
  constructor(
    @Inject(EPISODE_REPOSITORY)
    private readonly episodeRepository: IEpisodeRepository,
    @Inject(ANIME_REPOSITORY)
    private readonly animeRepository: IAnimeRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
  ) {}
  async execute(input: UpdateEpisodeInput): Promise<Result<Episode, AppError>> {
    // check episode id
    const id = EpisodeId.create(input.id);

    if (id.isErr()) return err(id.error);

    const isExisted = await this.episodeRepository.findById(id.value);

    if (!isExisted) {
      return err(
        new AppError('EPISODE_NOT_FOUND', `Episode ${input.id} not found`),
      );
    }

    //check rule
    const episode = isExisted.update(input);

    if (episode.isErr()) return err(episode.error);

    // check animeId
    const animeId = AnimeId.create(input.animeId);

    if (animeId.isErr()) return err(animeId.error);

    const anime = await this.animeRepository.findById(animeId.value);

    if (!anime)
      return err(
        new AppError('ANIME_NOT_FOUND', `Anime ${input.animeId} not found`),
      );

    // check episode number
    if (input.episodeNumber) {
      let episode: Result<Episode | null, AppError>;

      if (anime.getType() === 'MOVIE') {
        episode = await this.episodeRepository.findByAnimeIdAndEpisodeNumber(
          animeId.value,
          1,
        );
      } else {
        episode = await this.episodeRepository.findByAnimeIdAndEpisodeNumber(
          animeId.value,
          input.episodeNumber,
        );
      }

      if (episode) {
        return err(
          new AppError(
            'UPDATE_MOVIE_CONFLICT',
            'Each movie consists of only one episode.',
          ),
        );
      }
    }

    // update episode
    const result = await this.unitOfWork.runInTransaction(async () => {
      return await this.episodeRepository.updateEpisode(
        episode.value,
        id.value,
      );
    });

    if (result.isErr()) return err(result.error);

    return ok(episode.value);
  }
}
