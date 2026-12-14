import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { type ClientGrpc } from '@nestjs/microservices';
import {
  ANIME_SERVICE_NAME,
  AnimeServiceClient,
  decodeAppError,
  FindByAnimeIdResponse,
  withResilience,
} from '@packages/grpc';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';
import { AppError } from '@packages/pattern';
import { firstValueFrom } from 'rxjs';
import {
  mapAnimeGrpcErrorToAppError,
  mapAnimeReasonToUserErrorCode,
} from '../mappers/animeError.mapper';
import { IAnimeClient } from '@application/ports/IAnimeClient.port';
import { EpisodeSnapshot } from '@domain/entities/episodeSnapshot/episodeSnapshot.entity';

@Injectable()
export class AnimeClient implements OnModuleInit, IAnimeClient {
  private anime!: AnimeServiceClient;

  constructor(
    @Inject('ANIME_GRPC_CLIENT') private readonly client: ClientGrpc,
    @Inject(LOGGER_TOKEN) private readonly logger: ILogger,
  ) {}

  async findByEpisodeId(episodeIds: string[]): Promise<EpisodeSnapshot[]> {
    const results = await firstValueFrom(
      this.anime
        .findByEpisodeId({ episodeId: episodeIds })
        .pipe(withResilience({ timeoutMs: 3000, idempotent: true })),
    ).catch((error: unknown) => {
      const gRpcError = decodeAppError(error);

      if (!gRpcError) {
        throw mapAnimeGrpcErrorToAppError(error);
      }

      this.logger.error(gRpcError.message);

      throw new AppError(
        mapAnimeReasonToUserErrorCode(gRpcError.reason),
        gRpcError.message,
      );
    });

    return (results.episodes ?? []).map((episode) => {
      const updateAt = episode.updateAt?.seconds
        ? new Date(Number(episode.updateAt.seconds) * 1000)
        : null;

      return EpisodeSnapshot.reconstitute({
        ...episode,
        title: episode.title ?? null,
        thumbnail: episode.thumbnail ?? null,
        updateAt,
      });
    });
  }

  async findByAnimeId(animeId: string): Promise<FindByAnimeIdResponse> {
    return firstValueFrom(
      this.anime
        .findByAnimeId({ animeId })
        .pipe(withResilience({ timeoutMs: 3000, idempotent: true })),
    ).catch((error: unknown) => {
      const gRpcError = decodeAppError(error);

      if (!gRpcError) {
        throw mapAnimeGrpcErrorToAppError(error);
      }

      this.logger.error(gRpcError.message);

      throw new AppError(
        mapAnimeReasonToUserErrorCode(gRpcError.reason),
        gRpcError.message,
      );
    });
  }

  onModuleInit() {
    this.anime = this.client.getService<AnimeServiceClient>(ANIME_SERVICE_NAME);
  }
}
