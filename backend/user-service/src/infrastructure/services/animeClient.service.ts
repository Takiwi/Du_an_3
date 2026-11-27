import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { type ClientGrpc } from '@nestjs/microservices';
import {
  ANIME_SERVICE_NAME,
  AnimeServiceClient,
  decodeAppError,
  FindByAnimeIdResponse,
  FindByEpisodeIdResponse,
} from '@packages/grpc';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';
import { AppError } from '@packages/pattern';
import { firstValueFrom, timeout } from 'rxjs';
import {
  mapAnimeGrpcErrorToAppError,
  mapAnimeReasonToUserErrorCode,
} from '../mappers/animeError.mapper';
import { IAnimeClient } from '@application/ports/IAnimeClient.port';
import { EpisodeId } from '@domain/value-objects/episodeId.vo';

@Injectable()
export class AnimeClient implements OnModuleInit, IAnimeClient {
  private anime!: AnimeServiceClient;

  constructor(
    @Inject('ANIME_GRPC_CLIENT') private readonly client: ClientGrpc,
    @Inject(LOGGER_TOKEN) private readonly logger: ILogger,
  ) {}

  async findByEpisodeId(
    episodeId: EpisodeId,
  ): Promise<FindByEpisodeIdResponse> {
    return firstValueFrom(
      this.anime
        .findByEpisodeId({ episodeId: episodeId.toString() })
        .pipe(timeout(3000)),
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

  async findByAnimeId(animeId: string): Promise<FindByAnimeIdResponse> {
    return firstValueFrom(
      this.anime.findByAnimeId({ animeId }).pipe(timeout(3000)),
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
