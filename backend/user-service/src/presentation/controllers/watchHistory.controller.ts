import { CreateWatchHistoryUseCase } from '@application/useCases/watchHistory/createWatchHistory.usecase';
import {
  Body,
  Controller,
  HttpStatus,
  Param,
  Put,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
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

@ApiTags('Watch History')
@ApiBearerAuth()
@ApiCommonErrors()
@UseGuards(RoleAndPermissionGuard)
@Controller('watch-history')
export class WatchHistoryController {
  constructor(
    private readonly clsService: ClsService,
    private readonly createWatchHistoryUseCase: CreateWatchHistoryUseCase,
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
    'USER_NOT_FOUND',
    'INVALID_UUID',
    'EPISODE_NOT_FOUND',
    'INVALID_VIEWING_TIME',
    'INVALID_LAST_WATCH_AT',
    'ANIME_SERVICE_UNAVAILABLE',
  ])
  @Roles('USER', 'ADMIN')
  @Put(':id')
  async history(
    @Param('id') episodeId: string,
    @Body() watchHistoryDto: WatchHistoryDto,
  ) {
    const userId = this.clsService.get('userId');

    if (!userId) {
      throw new AppError('HEADER_MISSING', 'User ID is missing from request');
    }

    const result = await this.createWatchHistoryUseCase.execute(userId, {
      episodeId,
      ...watchHistoryDto,
    });

    if (result.isErr()) throw result.error;

    return result.value;
  }
}
