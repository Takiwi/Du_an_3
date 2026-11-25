import { AnimeConfirmUseCase } from '@application/usecase/anime/animeConfirm.usecase';
import { Controller } from '@nestjs/common';
import { status } from '@grpc/grpc-js';
import {
  AnimeServiceController,
  AnimeServiceControllerMethods,
  AppException,
  FindByAnimeIdRequest,
  FindByAnimeIdResponse,
  Timestamp,
} from '@packages/grpc';

@Controller()
@AnimeServiceControllerMethods()
export class UserGRpcController implements AnimeServiceController {
  constructor(private readonly animeConfirmUseCase: AnimeConfirmUseCase) {}

  async findByAnimeId(
    request: FindByAnimeIdRequest,
  ): Promise<FindByAnimeIdResponse> {
    try {
      const result = await this.animeConfirmUseCase.execute(request.animeId);

      if (!result) {
        throw new AppException({
          code: status.NOT_FOUND,
          domain: 'ANIME',
          message: `Anime (${request.animeId}) is not found`,
          reason: 'ANIME_NOT_FOUND',
        });
      }

      const updateAtMs = result.updateAt?.getTime();
      const updateAt: Timestamp | undefined =
        updateAtMs !== undefined
          ? {
              seconds: Math.floor(updateAtMs / 1000),
              nanos: (updateAtMs % 1000) * 1e6,
            }
          : undefined;

      return {
        title: result.title,
        poster: result.poster,
        updateAt: updateAt,
      };
    } catch (error) {
      if (error instanceof AppException) {
        throw error;
      }

      throw new AppException({
        code: status.UNKNOWN,
        domain: 'ANIME',
        message: `Error :${error}`,
        reason: 'INTERNAL_SERVER_ERROR',
      });
    }
  }
}
