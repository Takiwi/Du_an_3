import {
  EPISODE_REPOSITORY,
  type IEpisodeRepository,
} from '@domain/repositories/IEpisode.repository';
import { EpisodeId } from '@domain/value-objects/episodeId.vo';
import { Inject, Injectable } from '@nestjs/common';
import {
  EpisodesSnapshot,
  FindByEpisodeIdResponse,
  Timestamp,
} from '@packages/grpc';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

@Injectable()
export class EpisodeConfirmUseCase {
  constructor(
    @Inject(EPISODE_REPOSITORY)
    private readonly episodeRepository: IEpisodeRepository,
  ) {}

  async execute(
    ids: string[],
  ): Promise<Result<FindByEpisodeIdResponse, AppError>> {
    const uniqueIds = [...new Set(ids)];
    if (uniqueIds.length === 0) {
      return ok({ episodes: [] });
    }

    const episodeIds: EpisodeId[] = [];
    for (const id of uniqueIds) {
      const episodeId = EpisodeId.create(id);
      if (episodeId.isErr()) return err(episodeId.error);
      episodeIds.push(episodeId.value);
    }

    const results = await this.episodeRepository.confirmEpisode(episodeIds);

    const episodes: EpisodesSnapshot[] = results.map(
      ({ animeId, episode, updateAt }) => {
        const updateAtMs = updateAt?.getTime();
        const grpcUpdateAt: Timestamp | undefined =
          updateAtMs !== undefined
            ? {
                seconds: Math.floor(updateAtMs / 1000),
                nanos: (updateAtMs % 1000) * 1e6,
              }
            : undefined;

        return {
          id: episode.getId().toString(),
          animeId,
          title: episode.getTitle() ?? undefined,
          episodeNumber: episode.getEpisodeNumber(),
          duration: Number(episode.getDuration() ?? 0),
          thumbnail: episode.getThumbnail() ?? undefined,
          updateAt: grpcUpdateAt,
        };
      },
    );

    return ok({ episodes });
  }
}
