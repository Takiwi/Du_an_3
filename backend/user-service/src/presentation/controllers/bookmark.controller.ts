import { CreateBookmarkUsecase } from '@application/useCases/bookmark/createBookmark.usecase';
import { DeleteBookmarkUseCase } from '@application/useCases/bookmark/deleteBookmark.usecase';
import { GetBookmarksUseCase } from '@application/useCases/bookmark/getBookmarks.usecase';
import {
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';
import {
  ApiCommonErrors,
  ApiSuccessResponse,
  ApplyApiErrorsResponse,
} from '@packages/api-docs';
import { RoleAndPermissionGuard, Roles } from '@packages/authorization';
import { AppError } from '@packages/pattern';
import { ClsService } from '@packages/request-context';
import { GetBookmarksDto } from '@presentation/dto/requests/getBookmarks.dto';
import { BookmarkListResponseDto } from '@presentation/dto/responses/bookmarkResponse.dto';
import { BookmarkMapper } from '@presentation/mappers/bookmark.mapper';
import { ERROR_DEFINITIONS } from '../configs/error.config';
import { BookmarkCountUseCase } from '@application/useCases/bookmark/bookmarkCount.usecase';

export class BookmarkCountResponseDto {
  @ApiProperty({ example: 12, description: 'Tổng số anime đã lưu' })
  count!: number;
}

@ApiTags('Bookmark')
@ApiBearerAuth()
@ApiCommonErrors()
@UseGuards(RoleAndPermissionGuard)
@Controller('bookmark')
export class BookmarkController {
  constructor(
    private readonly clsService: ClsService,
    private readonly createBookmarkUsecase: CreateBookmarkUsecase,
    private readonly deleteBookmarkUseCase: DeleteBookmarkUseCase,
    private readonly getBookmarksUseCase: GetBookmarksUseCase,
    private readonly bookmarkCountUseCase: BookmarkCountUseCase,
  ) {}

  @ApiOperation({
    summary: 'Lấy danh sách bookmark của người dùng',
    description: 'Lấy danh sách anime đã bookmark có phân trang',
  })
  @ApiSuccessResponse({
    status: HttpStatus.OK,
    model: BookmarkListResponseDto,
    message: 'Get bookmarks successfully',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'HEADER_MISSING',
    'INVALID_UUID',
    'USER_NOT_FOUND',
    'VALIDATION_ERROR',
  ])
  @Roles('USER', 'ADMIN')
  @Get()
  async getBookmarks(@Query() getBookmarksDto: GetBookmarksDto) {
    const userId = this.clsService.get('userId');

    if (!userId) {
      throw new AppError('HEADER_MISSING', 'User ID is missing from request');
    }

    const result = await this.getBookmarksUseCase.execute({
      userId,
      page: getBookmarksDto.page,
      limit: getBookmarksDto.limit,
    });

    if (result.isErr()) throw result.error;

    return BookmarkMapper.toPaginationDto(result.value);
  }

  @ApiOperation({
    summary: 'Thêm anime vào bookmark',
    description: 'Lưu anime vào danh sách bookmark của người dùng',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'HEADER_MISSING',
    'USER_NOT_FOUND',
    'INVALID_UUID',
    'BOOKMARK_ALREADY_EXISTS',
    'ANIME_NOT_FOUND',
    'ANIME_SERVICE_UNAVAILABLE',
  ])
  @Roles('USER', 'ADMIN')
  @Post(':id')
  async create(@Param('id') animeId: string) {
    const userId = this.clsService.get('userId');

    if (!userId) {
      throw new AppError('HEADER_MISSING', 'User ID is missing from request');
    }

    const result = await this.createBookmarkUsecase.execute({
      userId,
      animeId,
    });

    if (result.isErr()) throw result.error;

    return result.value;
  }

  @ApiOperation({
    summary: 'Xóa anime khỏi bookmark',
    description: 'Xóa anime khỏi danh sách bookmark của người dùng',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'HEADER_MISSING',
    'INVALID_UUID',
    'BOOKMARK_NOT_FOUND',
  ])
  @Roles('USER', 'ADMIN')
  @Delete(':id')
  async delete(@Param('id') animeId: string) {
    const userId = this.clsService.get('userId');

    if (!userId) {
      throw new AppError('HEADER_MISSING', 'User ID is missing from request');
    }

    const result = await this.deleteBookmarkUseCase.execute({
      userId,
      animeId,
    });

    if (result.isErr()) throw result.error;

    return result.value;
  }

  @ApiOperation({
    summary: 'Đếm số lượng anime đã lưu của người dùng',
    description: 'Trả về tổng số bookmark của người dùng hiện tại',
  })
  @ApiSuccessResponse({
    status: HttpStatus.OK,
    model: BookmarkCountResponseDto,
    message: 'Get bookmark count successfully',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'HEADER_MISSING',
    'INVALID_UUID',
    'USER_NOT_FOUND',
  ])
  @Roles('USER', 'ADMIN')
  @Get('count')
  async bookmarkCount(): Promise<BookmarkCountResponseDto> {
    const userId = this.clsService.get('userId');

    if (!userId) {
      throw new AppError('HEADER_MISSING', 'User ID is missing from request');
    }

    const result = await this.bookmarkCountUseCase.execute(userId);

    if (result.isErr()) throw result.error;

    return { count: result.value };
  }
}
