import { Episode } from '@domain/entities/episode/episode.entity';
import {
  EPISODE_REPOSITORY,
  type IEpisodeRepository,
} from '@domain/repositories/IEpisode.repository';
import { EpisodeId } from '@domain/value-objects/episodeId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

@Injectable()
export class GetEpisodeUseCase {
  constructor(
    @Inject(EPISODE_REPOSITORY)
    private readonly episodeRepository: IEpisodeRepository,
  ) {}

  async execute(id: string): Promise<Result<Episode, AppError>> {
    // 1. check episode
    const episodeId = EpisodeId.create(id);

    if (episodeId.isErr()) return err(episodeId.error);

    const episode = await this.episodeRepository.findById(episodeId.value);

    if (!episode) {
      return err(
        new AppError('EPISODE_NOT_FOUND', `Episode ${id} is not found`),
      );
    }

    // 2. return episode
    return ok(episode);
  }
}
