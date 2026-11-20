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
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  ApiCommonErrors,
  ApiSuccessResponse,
  ApplyApiErrorsResponse,
} from '@packages/api-docs';
import {
  Roles,
  Permissions,
  RoleAndPermissionGuard,
} from '@packages/authorization';
import { CreateEpisodeDto } from '@presentation/dto/requests/createEpisode.dto';
import { UpdateEpisodeDto } from '@presentation/dto/requests/updateEpisode.dto';
import { EpisodeResponseDto } from '@presentation/dto/responses/episodeResponse.dto';
import { episodeMapper } from '@presentation/mapper/episode.mapper';
import { ERROR_DEFINITIONS } from '../configs/error.config';

@ApiTags('Episode')
@ApiBearerAuth()
@ApiCommonErrors()
@UseGuards(RoleAndPermissionGuard)
@Controller('episode')
export class EpisodeController {
  constructor(
    private readonly getEpisodeUseCase: GetEpisodeUseCase,
    private readonly createEpisodeUseCase: CreateEpisodeUseCase,
    private readonly updateEpisodeUseCase: UpdateEpisodeUseCase,
    private readonly deleteEpisodeUseCase: DeleteEpisodeUseCase,
  ) {}

  @ApiOperation({
    summary: 'Lấy thông tin tập phim',
    description: 'Lấy chi tiết tập phim theo ID',
  })
  @ApiSuccessResponse({
    status: 200,
    model: EpisodeResponseDto,
    message: 'Get episode successfully',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'INVALID_UUID',
    'EPISODE_NOT_FOUND',
  ])
  @Roles('ADMIN', 'USER')
  @Permissions('ANIME_DATA:READ')
  @Get('/:id')
  async getEpisode(@Param('id') id: string) {
    const episode = await this.getEpisodeUseCase.execute(id);

    if (episode.isErr()) throw episode.error;

    return episodeMapper(episode.value);
  }

  @ApiOperation({
    summary: 'Tạo tập phim mới',
    description: 'Tạo một tập phim mới cho bộ anime',
  })
  @ApiSuccessResponse({
    status: 201,
    model: EpisodeResponseDto,
    message: 'Create episode successfully',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'INVALID_UUID',
    'ANIME_NOT_FOUND',
    'INVALID_EPISODE',
    'INVALID_NUMBER_IN_EPISODE',
  ])
  @Roles('ADMIN')
  @Permissions('ANIME_DATA:WRITE')
  @Post('create')
  async create(@Body() createEpisodeDto: CreateEpisodeDto) {
    const result = await this.createEpisodeUseCase.execute(createEpisodeDto);

    if (result.isErr()) throw result.error;

    return episodeMapper(result.value);
  }

  @ApiOperation({
    summary: 'Cập nhật tập phim',
    description: 'Cập nhật số tập hoặc video media ID của tập phim',
  })
  @ApiSuccessResponse({
    status: 200,
    model: EpisodeResponseDto,
    message: 'Update episode successfully',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'INVALID_UUID',
    'EPISODE_NOT_FOUND',
    'ANIME_NOT_FOUND',
    'UPDATE_MOVIE_CONFLICT',
    'INVALID_NUMBER_IN_EPISODE',
  ])
  @Roles('ADMIN')
  @Permissions('ANIME_DATA:WRITE')
  @Patch('update/:id')
  async update(
    @Param('id') id: string,
    @Body() updateEpisodeDto: UpdateEpisodeDto,
  ) {
    const result = await this.updateEpisodeUseCase.execute(
      id,
      updateEpisodeDto,
    );

    if (result.isErr()) throw result.error;

    return episodeMapper(result.value);
  }

  @ApiOperation({
    summary: 'Xóa tập phim',
    description: 'Xóa tập phim theo ID',
  })
  @ApiSuccessResponse({
    status: 200,
    message: 'Delete episode successfully',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'INVALID_UUID',
    'EPISODE_NOT_FOUND',
  ])
  @Roles('ADMIN')
  @Permissions('ANIME_DATA:WRITE')
  @Delete('delete/:id')
  async delete(@Param('id') id: string) {
    const result = await this.deleteEpisodeUseCase.execute(id);

    if (result.isErr()) throw result.error;

    return { message: 'Episode deleted successfully' };
  }
}
