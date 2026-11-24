import { DeleteRatingUseCase } from '@application/usecase/rating/deleteRating.usecase';
import { RatingIncreaseUseCase } from '@application/usecase/rating/ratingIncrease.usecase';
import { UpdateRatingUseCase } from '@application/usecase/rating/updateRating.usecase';
import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  // ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { ApiCommonErrors, ApplyApiErrorsResponse } from '@packages/api-docs';
import { Roles, RoleAndPermissionGuard } from '@packages/authorization';
import { AppError } from '@packages/pattern';
import { ClsService } from '@packages/request-context';
import { DeleteRating } from '@presentation/dto/requests/deleteRating';
import { RatingIncreaseDto } from '@presentation/dto/requests/ratingIncrease.dto';
import { ERROR_DEFINITIONS } from '../configs/error.config';
import { GetAnimeListUseCase } from '@application/usecase/anime/getAnimeList.usecase';
import { AnimeResponse } from '@presentation/mapper/anime.mapper';

@ApiTags('Rating')
// @ApiBearerAuth()
@ApiCommonErrors()
@Roles('ADMIN', 'USER')
@UseGuards(RoleAndPermissionGuard)
@Controller('rating')
export class RatingController {
  constructor(
    private readonly ratingIncreaseUseCase: RatingIncreaseUseCase,
    private readonly updateRatingUseCase: UpdateRatingUseCase,
    private readonly deleteRatingUseCase: DeleteRatingUseCase,
    private readonly getAnimeListUseCase: GetAnimeListUseCase,
    private readonly clsService: ClsService,
  ) {}

  @ApiOperation({
    summary: 'Lấy bảng xếp hạng anime',
    description:
      'Trả về danh sách anime được xếp hạng theo Bayesian weighted score',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Số lượng anime trả về (mặc định 50)',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Số trang (mặc định 1)',
  })
  @Get('rank')
  async getRank(@Query('limit') limit?: number, @Query('page') page?: number) {
    const parsedLimit = limit ? Number(limit) : 50;
    const parsedPage = page ? Number(page) : 1;

    const result = await this.getAnimeListUseCase.execute({
      limit: parsedLimit,
      page: parsedPage,
      sort: 'rating',
    });

    if (result.isErr()) throw result.error;

    return AnimeResponse.toPaginationDto(result.value);
  }

  @ApiOperation({
    summary: 'Đánh giá anime',
    description: 'Thêm điểm đánh giá mới cho anime (từ 1 đến 10)',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'ANIME_NOT_FOUND',
    'RATING_TWICE_TIME',
    'INVALID_SCORE',
  ])
  @Post()
  async ratingIncrease(@Body() ratingIncreaseDto: RatingIncreaseDto) {
    const userId = this.clsService.get('userId') as string;
    if (!userId) {
      throw new AppError('HEADER_MISSING', 'User ID is missing from request');
    }

    const result = await this.ratingIncreaseUseCase.execute(
      ratingIncreaseDto.animeId,
      userId,
      ratingIncreaseDto.score,
    );

    if (result.isErr()) throw result.error;

    return { message: 'Rate anime successfully' };
  }

  @ApiOperation({
    summary: 'Cập nhật điểm đánh giá anime',
    description: 'Thay đổi điểm đánh giá đã gửi trước đó',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'ANIME_NOT_FOUND',
    'ANIME_RATING_NOT_FOUND',
    'INVALID_SCORE',
  ])
  @Patch()
  async updateAnimeRating(@Body() updateRatingDto: RatingIncreaseDto) {
    const userId = this.clsService.get('userId') as string;
    if (!userId) {
      throw new AppError('HEADER_MISSING', 'User ID is missing from request');
    }

    const result = await this.updateRatingUseCase.execute(
      updateRatingDto.animeId,
      userId,
      updateRatingDto.score,
    );

    if (result.isErr()) throw result.error;

    return { message: 'Update anime rating successfully' };
  }

  @ApiOperation({
    summary: 'Xóa đánh giá anime',
    description:
      'Xóa lượt đánh giá của người dùng cho anime và tính lại điểm trung bình',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'ANIME_NOT_FOUND',
    'ANIME_RATING_NOT_FOUND',
  ])
  @Delete()
  async deleteAnimeRating(@Body() deleteRating: DeleteRating) {
    const userId = this.clsService.get('userId') as string;
    if (!userId) {
      throw new AppError('HEADER_MISSING', 'User ID is missing from request');
    }

    const result = await this.deleteRatingUseCase.execute(
      deleteRating.animeId,
      userId,
    );

    if (result.isErr()) throw result.error;

    return { message: 'Delete anime rating successfully' };
  }
}
