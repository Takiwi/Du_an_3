import { CreateEpisodeUseCase } from '@application/usecase/episode/createEpisode.use.case';
import { DeleteEpisodeUseCase } from '@application/usecase/episode/deleteEpisode.usecase';
import { GetEpisodeUseCase } from '@application/usecase/episode/getEpisode.usecase';
import { UpdateEpisodeUseCase } from '@application/usecase/episode/updateEpisode.usecase';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { RoleAndPermissionGuard } from '@packages/authorization';
import { CreateEpisodeDto } from '@presentation/dto/requests/createEpisode.dto';
import { UpdateEpisodeDto } from '@presentation/dto/requests/updateEpisode.dto';

@UseGuards(RoleAndPermissionGuard)
@Controller('episode')
export class EpisodeController {
  constructor(
    private readonly getEpisodeUseCase: GetEpisodeUseCase,
    private readonly createEpisodeUseCase: CreateEpisodeUseCase,
    private readonly updateEpisodeUseCase: UpdateEpisodeUseCase,
    private readonly deleteEpisodeUseCas: DeleteEpisodeUseCase,
  ) {}

  @Get('/:id')
  async getEpisode(@Param() id: string) {
    const episode = await this.getEpisodeUseCase.execute(id);

    if (episode.isErr()) throw episode.error;

    return episode.value;
  }

  @Post('create')
  async create(@Body() createEpisodeDto: CreateEpisodeDto) {
    const result = await this.createEpisodeUseCase.execute(createEpisodeDto);

    if (result.isErr()) throw result.error;

    return result.value;
  }

  @Patch('update/:id')
  async update(
    @Param() id: string,
    @Body() updateEpisodeDto: UpdateEpisodeDto,
  ) {
    const result = await this.updateEpisodeUseCase.execute(
      id,
      updateEpisodeDto,
    );

    if (result.isErr()) throw result.error;

    return result.value;
  }

  @Delete('delete/:id')
  async delete(@Param() id: string) {
    const result = await this.deleteEpisodeUseCas.execute(id);

    if (result.isErr()) throw result.error;

    return result.value;
  }
}
