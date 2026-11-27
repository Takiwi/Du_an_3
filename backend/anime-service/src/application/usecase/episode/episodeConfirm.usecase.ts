import {
  EPISODE_REPOSITORY,
  type IEpisodeRepository,
} from '@domain/repositories/IEpisode.repository';
import { EpisodeId } from '@domain/value-objects/episodeId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { FindByEpisodeIdResponse, Timestamp } from '@packages/grpc';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

@Injectable()
export class EpisodeConfirmUseCase {
  constructor(
    @Inject(EPISODE_REPOSITORY)
    private readonly episodeRepository: IEpisodeRepository,
  ) {}

  async execute(
    id: string,
  ): Promise<Result<FindByEpisodeIdResponse, AppError>> {
    const episodeId = EpisodeId.create(id);
    if (episodeId.isErr()) return err(episodeId.error);

    const result = await this.episodeRepository.confirmEpisode(episodeId.value);

    if (!result) {
      return err(
        new AppError('EPISODE_NOT_FOUND', `Episode (${id}) not found`),
      );
    }

    const updateAtMs = result.updateAt?.getTime();
    const updateAt: Timestamp | undefined =
      updateAtMs !== undefined
        ? {
            seconds: Math.floor(updateAtMs / 1000),
            nanos: (updateAtMs % 1000) * 1e6,
          }
        : undefined;

    return ok({
      title: result.episode.getTitle() ?? undefined,
      episodeNumber: result.episode.getEpisodeNumber(),
      thumbnail: result.episode.getThumbnail() ?? undefined,
      updateAt,
    });
  }
}
