import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import {
  EPISODE_REPOSITORY,
  type IEpisodeRepository,
} from '@domain/repositories/IEpisode.repository';
import { EpisodeId } from '@domain/value-objects/episodeId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

@Injectable()
export class DeleteEpisodeUseCase {
  constructor(
    @Inject(EPISODE_REPOSITORY)
    private readonly episodeRepository: IEpisodeRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
  ) {}

  async execute(episodeId: string): Promise<Result<void, AppError>> {
    // check episode
    const id = EpisodeId.create(episodeId);

    if (id.isErr()) return err(id.error);

    const episode = await this.episodeRepository.findById(id.value);

    if (!episode)
      return err(
        new AppError('EPISODE_NOT_FOUND', `Episode ${episodeId} not found`),
      );

    const result = await this.unitOfWork.runInTransaction(async () => {
      return await this.episodeRepository.deleteEpisode(id.value);
    });

    if (result.isErr()) return err(result.error);

    return ok();
  }
}
