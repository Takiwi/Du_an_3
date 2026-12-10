import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { type Request } from 'express';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  ApiCommonErrors,
  ApiSuccessResponse,
  ApplyApiErrorsResponse,
} from '@packages/api-docs';
import { CreateAnimeDto } from '../dto/requests/createAnime.dto';
import { AnimeResponse } from '@presentation/mapper/anime.mapper';
import { UpdateAnimeUseCase } from '@application/usecase/anime/updateAnime.usecase';
import { UpdateAnimeDto } from '@presentation/dto/requests/updateAnime.dto';
import { DeleteAnimeUseCase } from '@application/usecase/anime/deleteAnime.usecase';
import { CreateAnimeWithFranchiseUseCase } from '@application/usecase/anime/createAnimeWithFranchise.usecase';
import { AnimeDetailsUseCase } from '@application/usecase/anime/animeDetails.usecase';
import {
  Roles,
  Permissions,
  RoleAndPermissionGuard,
  PublicRoute,
} from '@packages/authorization';
import {
  AnimeListResponseDto,
  AnimeResponseDto,
} from '@presentation/dto/responses/animeResponse.dto';
import { ERROR_DEFINITIONS } from '../configs/error.config';
import { GetAnimeListUseCase } from '@application/usecase/anime/getAnimeList.usecase';
import { AnimeListDto } from '@presentation/dto/requests/animeList.dto';

@ApiTags('Anime')
@ApiBearerAuth()
@ApiCommonErrors()
@UseGuards(RoleAndPermissionGuard)
@Controller('anime')
export class AnimeController {
  constructor(
    private readonly createAnimeWithFranchiseUseCase: CreateAnimeWithFranchiseUseCase,
    private readonly updateAnimeUseCase: UpdateAnimeUseCase,
    private readonly deleteAnimeUseCase: DeleteAnimeUseCase,
    private readonly animeDetailsUseCase: AnimeDetailsUseCase,
    private readonly getAnimeListUseCase: GetAnimeListUseCase,
  ) {}

  @ApiOperation({
    summary: 'Tạo anime mới',
    description: 'Tạo một bộ anime mới cùng với thông tin franchise (nếu có)',
  })
  @ApiSuccessResponse({
    status: 201,
    model: AnimeResponseDto,
    message: 'Create anime successfully',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'INVALID_STATUS',
    'INVALID_TYPE',
    'INVALID_SEASON',
    'INVALID_RELEASE_DATE',
    'INVALID_DESCRIPTION',
    'INVALID_TOTAL_EPISODES',
    'CATEGORY_NOT_FOUND',
  ])
  @Roles('ADMIN')
  @Permissions('ANIME_DATA:WRITE')
  @Post('create')
  async create(@Body() createAnimeDto: CreateAnimeDto) {
    const result =
      await this.createAnimeWithFranchiseUseCase.execute(createAnimeDto);

    if (result.isErr()) throw result.error;

    return AnimeResponse.toDto(result.value);
  }

  @ApiOperation({
    summary: 'Cập nhật thông tin anime',
    description: 'Cập nhật thông tin chi tiết của một bộ anime theo ID',
  })
  @ApiSuccessResponse({
    status: 200,
    model: AnimeResponseDto,
    message: 'Update anime successfully',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'INVALID_UUID',
    'ANIME_NOT_FOUND',
    'INVALID_STATUS',
    'INVALID_TYPE',
    'INVALID_SEASON',
    'INVALID_RELEASE_DATE',
    'INVALID_DESCRIPTION',
    'INVALID_TOTAL_EPISODES',
    'CATEGORY_NOT_FOUND',
  ])
  @Roles('ADMIN')
  @Permissions('ANIME_DATA:WRITE')
  @Patch('update/:id')
  async update(
    @Param('id') id: string,
    @Body() updateAnimeDto: UpdateAnimeDto,
  ) {
    const result = await this.updateAnimeUseCase.execute(id, updateAnimeDto);

    if (result.isErr()) throw result.error;

    return AnimeResponse.toDto(result.value);
  }

  @ApiOperation({
    summary: 'Xóa anime',
    description: 'Xóa một bộ anime khỏi hệ thống theo ID',
  })
  @ApiSuccessResponse({
    status: 200,
    message: 'Delete anime successfully',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'INVALID_UUID',
    'ANIME_NOT_FOUND',
  ])
  @Roles('ADMIN')
  @Permissions('ANIME_DATA:WRITE')
  @Delete('delete/:id')
  async delete(@Param('id') id: string) {
    const result = await this.deleteAnimeUseCase.execute(id);

    if (result.isErr()) throw result.error;

    return { message: 'Anime deleted successfully' };
  }

  @ApiOperation({
    summary: 'Lấy danh sách anime nổi bật (Hero Banner)',
    description:
      'Lấy danh sách anime tiêu biểu kèm banner phục vụ hiển thị Hero Banner trang chủ',
  })
  @ApiSuccessResponse({
    status: 200,
    model: AnimeListResponseDto,
    message: 'Get featured anime list successfully',
  })
  @PublicRoute()
  @Get('featured')
  async animeFeatured() {
    const result = await this.getAnimeListUseCase.execute({
      limit: 5,
      sort: 'latest',
    });

    if (result.isErr()) throw result.error;

    return AnimeResponse.toPaginationDto(result.value);
  }

  @ApiOperation({
    summary: 'Lấy chi tiết anime',
    description: 'Lấy thông tin chi tiết của anime theo ID',
  })
  @ApiSuccessResponse({
    status: 200,
    model: AnimeResponseDto,
    message: 'Get anime details successfully',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'INVALID_UUID',
    'ANIME_NOT_FOUND',
  ])
  @PublicRoute()
  @Get('/:id')
  async detail(@Param('id') id: string) {
    const result = await this.animeDetailsUseCase.execute(id);

    if (result.isErr()) throw result.error;

    return AnimeResponse.toDto(result.value);
  }

  @ApiOperation({
    summary: 'Lấy danh sách anime',
    description:
      'Lấy danh sách anime có phân trang, hỗ trợ lọc theo mùa, thể loại, trạng thái, năm và sắp xếp',
  })
  @ApiSuccessResponse({
    status: 200,
    model: AnimeListResponseDto,
    message: 'Get anime list successfully',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'INVALID_PAGE',
    'INVALID_LIMIT',
    'VALIDATION_ERROR',
  ])
  @PublicRoute()
  @Get()
  async animeList(
    @Query() animeListDto: AnimeListDto,
    @Req() req: Request,
  ) {
    const rawRoles = req.headers['x-user-roles'];
    const rolesText = Array.isArray(rawRoles)
      ? rawRoles.join(',')
      : String(rawRoles ?? '');
    const isAdmin = rolesText
      .split(',')
      .map((r) => r.trim())
      .includes('ADMIN');

    const result = await this.getAnimeListUseCase.execute({
      ...animeListDto,
      includeUnpublished: Boolean(animeListDto.includeUnpublished && isAdmin),
    });

    if (result.isErr()) throw result.error;

    return AnimeResponse.toPaginationDto(result.value);
  }
}
