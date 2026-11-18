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

@Injectable()
export class UpdateEpisodeUseCase {
  constructor(
    @Inject(EPISODE_REPOSITORY)
    private readonly episodeRepository: IEpisodeRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
  ) {}
  async execute(
    id: string,
    input: UpdateEpisodeInput,
  ): Promise<Result<Episode, AppError>> {
    // 1. check episode id
    const episodeId = EpisodeId.create(id);

    if (episodeId.isErr()) return err(episodeId.error);

    const isExisted = await this.episodeRepository.findById(episodeId.value);

    if (!isExisted) {
      return err(new AppError('EPISODE_NOT_FOUND', `Episode ${id} not found`));
    }

    // 2. check rule (skip undefined fields so existing values are preserved)
    const updateProps = Object.fromEntries(
      Object.entries(input).filter(([, value]) => value !== undefined),
    );

    const episode = isExisted.update(updateProps);

    if (episode.isErr()) return err(episode.error);

    // 3. update episode
    await this.unitOfWork.runInTransaction(async () => {
      await this.episodeRepository.updateEpisode(episode.value);
    });

    return ok(episode.value);
  }
}
