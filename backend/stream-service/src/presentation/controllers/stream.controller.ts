import { CreateStreamUrlUseCase } from '@application/usecases/createStreamUrl.usecase';
import { Controller, Get, Param } from '@nestjs/common';

@Controller('play')
export class StreamController {
  constructor(
    private readonly createStreamUrlUseCase: CreateStreamUrlUseCase,
  ) {}

  @Get(':id')
  async createUrl(@Param() mediaAssetId: string) {
    const result = await this.createStreamUrlUseCase.execute({
      videoMediaId: mediaAssetId,
    });

    if (result.isErr()) throw result.error;

    return result.value;
  }
}
