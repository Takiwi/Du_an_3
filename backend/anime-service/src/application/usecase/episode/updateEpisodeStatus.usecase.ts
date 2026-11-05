import {
  EPISODE_REPOSITORY,
  type IEpisodeRepository,
} from '@domain/repositories/IEpisode.repository';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import { UpdateEpisodeStatusInput } from './episode.contract';
import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';

@Injectable()
export class UpdateEpisodeStatusUseCase {
  constructor(
    @Inject(EPISODE_REPOSITORY)
    private readonly episodeRepository: IEpisodeRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
  ) {}

  async execute(
    input: UpdateEpisodeStatusInput,
  ): Promise<Result<void, AppError>> {
    // 1. check media asset id
    const episode = await this.episodeRepository.findByVideoMediaId(
      input.videoMediaId,
    );

    if (!episode)
      return err(
        new AppError(
          'EPISODE_NOT_FOUND',
          `Episode ${input.videoMediaId} not found`,
        ),
      );

    // 2. check status
    const updateEpisode = episode.update({
      status: input.status,
      duration: input.duration,
    });

    if (updateEpisode.isErr()) return err(updateEpisode.error);

    // 3. update episode
    await this.unitOfWork.runInTransaction(async () => {
      await this.episodeRepository.updateEpisodeStatusAndDuration(
        updateEpisode.value,
      );
    });

    return ok();
  }
}
