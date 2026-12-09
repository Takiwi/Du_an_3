import { DeleteAllHistoryUseCase } from '@application/useCases/watchHistory/deleteAllHistory.usecase';
import { DeleteHistoryUseCase } from '@application/useCases/watchHistory/deleteHistory.usecase';
import { GetWatchHistoryUseCase } from '@application/useCases/watchHistory/getWatchHistory.usecase';
import { WatchStatisticsUseCase } from '@application/useCases/watchHistory/watchStatistics.usecase';
import { WatchProgressCache } from '@application/useCases/watchHistory/watchProgressCache.usecase';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiProperty,
  ApiTags,
} from '@nestjs/swagger';
import {
  ApiCommonErrors,
  ApiSuccessResponse,
  ApplyApiErrorsResponse,
} from '@packages/api-docs';
import { RoleAndPermissionGuard, Roles } from '@packages/authorization';
import { AppError } from '@packages/pattern';
import { ClsService } from '@packages/request-context';
import { ERROR_DEFINITIONS } from '@presentation/configs/error.config';
import { WatchHistoryDto } from '@presentation/dto/requests/createWatchHistory.dto';
import { GetWatchHistoryDto } from '@presentation/dto/requests/getWatchHistory.dto';
import { WatchHistoryListResponseDto } from '@presentation/dto/responses/watchHistoryResponse.dto';
import { WatchHistoryMapper } from '@presentation/mappers/watchHistory.mapper';

export class WatchStatsResponseDto {
  @ApiProperty({ example: 24, description: 'Tổng số tập phim đã xem' })
  watched!: number;

  @ApiProperty({ example: 34560, description: 'Tổng thời gian xem (giây)' })
  timeWatched!: number;
}

@ApiTags('Watch History')
@ApiBearerAuth()
@ApiCommonErrors()
@UseGuards(RoleAndPermissionGuard)
@Controller('watch-history')
export class WatchHistoryController {
  constructor(
    private readonly clsService: ClsService,
    private readonly watchProgressCache: WatchProgressCache,
    private readonly deleteHistoryUseCase: DeleteHistoryUseCase,
    private readonly deleteAllHistoryUseCase: DeleteAllHistoryUseCase,
    private readonly getWatchHistoryUseCase: GetWatchHistoryUseCase,
    private readonly watchStatisticsUseCase: WatchStatisticsUseCase,
  ) {}

  @ApiOperation({
    summary: 'Lưu hoặc cập nhật lịch sử xem tập phim',
    description:
      'Tạo mới hoặc cập nhật tiến độ xem của người dùng cho một tập phim',
  })
  @ApiParam({
    name: 'id',
    description: 'ID của tập phim (Episode UUID v4)',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiSuccessResponse({
    status: HttpStatus.OK,
    message: 'Save watch history successfully',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'HEADER_MISSING',
    'INVALID_UUID',
    'INVALID_VIEWING_TIME',
    'INVALID_LAST_WATCH_AT',
    'CONVERT_FAIL',
  ])
  @Roles('USER', 'ADMIN')
  @Put(':id')
  async createOrUpdateHistory(
    @Param('id') episodeId: string,
    @Body() watchHistoryDto: WatchHistoryDto,
  ) {
    const userId = this.clsService.get('userId');

    if (!userId) {
      throw new AppError('HEADER_MISSING', 'User ID is missing from request');
    }

    const result = await this.watchProgressCache.execute(userId, {
      episodeId,
      ...watchHistoryDto,
    });

    if (result.isErr()) throw result.error;

    return result.value;
  }

  @ApiOperation({
    summary: 'Xóa lịch sử xem tập phim',
    description: 'Xóa bản ghi lịch sử xem của người dùng theo ID tập phim',
  })
  @ApiParam({
    name: 'id',
    description: 'ID của tập phim (Episode UUID v4)',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiSuccessResponse({
    status: HttpStatus.OK,
    message: 'Delete watch history successfully',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'HEADER_MISSING',
    'INVALID_UUID',
    'WATCH_HISTORY_NOT_FOUND',
  ])
  @Roles('USER', 'ADMIN')
  @Delete(':id')
  async deleteHistory(@Param('id') episodeId: string) {
    const userId = this.clsService.get('userId');

    if (!userId) {
      throw new AppError('HEADER_MISSING', 'User ID is missing from request');
    }

    const result = await this.deleteHistoryUseCase.execute(userId, episodeId);

    if (result.isErr()) throw result.error;

    return result.value;
  }

  @ApiOperation({
    summary: 'Xóa toàn bộ lịch sử xem',
    description: 'Xóa tất cả bản ghi lịch sử xem của người dùng hiện tại',
  })
  @ApiSuccessResponse({
    status: HttpStatus.OK,
    message: 'Delete all watch history successfully',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'HEADER_MISSING',
    'INVALID_UUID',
    'WATCH_HISTORY_NOT_FOUND',
  ])
  @Roles('USER', 'ADMIN')
  @Delete()
  async deleteAllHistory() {
    const userId = this.clsService.get('userId');

    if (!userId) {
      throw new AppError('HEADER_MISSING', 'User ID is missing from request');
    }

    const result = await this.deleteAllHistoryUseCase.execute(userId);

    if (result.isErr()) throw result.error;

    return result.value;
  }

  @ApiOperation({
    summary: 'Lấy danh sách lịch sử xem phim',
    description:
      'Lấy danh sách lịch sử xem phim có phân trang của người dùng hiện tại, sắp xếp theo thời gian xem gần nhất',
  })
  @ApiSuccessResponse({
    status: HttpStatus.OK,
    model: WatchHistoryListResponseDto,
    message: 'Get watch history successfully',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'HEADER_MISSING',
    'INVALID_UUID',
    'VALIDATION_ERROR',
  ])
  @Roles('USER', 'ADMIN')
  @Get()
  async getWatchHistory(@Query() getWatchHistoryDto: GetWatchHistoryDto) {
    const userId = this.clsService.get('userId');

    if (!userId) {
      throw new AppError('HEADER_MISSING', 'User ID is missing from request');
    }

    const result = await this.getWatchHistoryUseCase.execute({
      userId,
      limit: getWatchHistoryDto.limit,
      page: getWatchHistoryDto.page,
    });

    if (result.isErr()) throw result.error;

    return WatchHistoryMapper.toPaginationDto(result.value);
  }

  @ApiOperation({
    summary: 'Thống kê số tập và tổng thời gian đã xem',
    description: 'Trả về tổng số tập phim đã xem và tổng thời lượng (giây) của người dùng hiện tại',
  })
  @ApiSuccessResponse({
    status: HttpStatus.OK,
    model: WatchStatsResponseDto,
    message: 'Get watched stats successfully',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'HEADER_MISSING',
    'INVALID_UUID',
    'USER_NOT_FOUND',
  ])
  @Roles('USER', 'ADMIN')
  @Get('stats')
  async watchedStats(): Promise<WatchStatsResponseDto> {
    const userId = this.clsService.get('userId');

    if (!userId) {
      throw new AppError('HEADER_MISSING', 'User ID is missing from request');
    }

    const result = await this.watchStatisticsUseCase.execute(userId);

    if (result.isErr()) throw result.error;

    return result.value;
  }
}
