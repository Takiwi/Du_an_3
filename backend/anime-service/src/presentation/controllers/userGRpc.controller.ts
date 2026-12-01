import { AnimeConfirmUseCase } from '@application/usecase/anime/animeConfirm.usecase';
import { EpisodeConfirmUseCase } from '@application/usecase/episode/episodeConfirm.usecase';
import { Controller, UseFilters } from '@nestjs/common';
import {
  AnimeServiceController,
  AnimeServiceControllerMethods,
  FindByAnimeIdRequest,
  FindByAnimeIdResponse,
  FindByEpisodeIdRequest,
  FindByEpisodeIdResponse,
} from '@packages/grpc';
import { GRpcExceptionFilter } from '../filters/gRpcException.filter';

@Controller()
@UseFilters(GRpcExceptionFilter)
@AnimeServiceControllerMethods()
export class UserGRpcController implements AnimeServiceController {
  constructor(
    private readonly animeConfirmUseCase: AnimeConfirmUseCase,
    private readonly episodeConfirmUseCase: EpisodeConfirmUseCase,
  ) {}

  async findByEpisodeId(
    request: FindByEpisodeIdRequest,
  ): Promise<FindByEpisodeIdResponse> {
    const result = await this.episodeConfirmUseCase.execute(
      request.episodeId ?? [],
    );

    if (result.isErr()) throw result.error;

    return result.value;
  }

  async findByAnimeId(
    request: FindByAnimeIdRequest,
  ): Promise<FindByAnimeIdResponse> {
    const result = await this.animeConfirmUseCase.execute(request.animeId);

    if (result.isErr()) throw result.error;

    return result.value;
  }
}
