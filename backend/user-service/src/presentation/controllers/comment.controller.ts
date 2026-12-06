import { CreateCommentUseCase } from '@application/useCases/comment/createComment.usecase';
import { DeleteCommentUseCase } from '@application/useCases/comment/deleteComment.usecase';
import { GetReplyCommentUseCase } from '@application/useCases/comment/getReplyComment.usecase';
import { GetRootCommentUseCase } from '@application/useCases/comment/getRootComment.usecase';
import { UpdateCommentUseCase } from '@application/useCases/comment/updateComment.usecase';
import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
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
import {
  PublicRoute,
  Roles,
  RoleAndPermissionGuard,
} from '@packages/authorization';
import { AppError } from '@packages/pattern';
import { ClsService } from '@packages/request-context';
import { CreateCommentDto } from '@presentation/dto/requests/createComment.dto';
import { DeleteCommentDto } from '@presentation/dto/requests/deleteComment.dto';
import { UpdateCommentDto } from '@presentation/dto/requests/updateComment.dto';
import { CommentResponseDto } from '@presentation/dto/responses/commentResponse.dto';
import { CommentMapper } from '@presentation/mappers/comment.mapper';
import { ERROR_DEFINITIONS } from '../configs/error.config';
import { GetRootCommentDto } from '@presentation/dto/requests/getRootComment.dto';

@ApiTags('Comment')
@ApiCommonErrors()
@UseGuards(RoleAndPermissionGuard)
@Controller('comment')
export class CommentController {
  constructor(
    private readonly createCommentUseCase: CreateCommentUseCase,
    private readonly updateCommentUseCase: UpdateCommentUseCase,
    private readonly deleteCommentUseCase: DeleteCommentUseCase,
    private readonly getRootCommentUseCase: GetRootCommentUseCase,
    private readonly getReplyCommentUseCase: GetReplyCommentUseCase,
    private readonly clsService: ClsService,
  ) {}

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Tạo bình luận mới',
    description: 'Tạo bình luận gốc cho tập phim hoặc trả lời bình luận khác',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'HEADER_MISSING',
    'INVALID_CONTENT',
    'CONTENT_TOO_LONG',
    'COMMENT_NOT_FOUND',
    'INVALID_COMMENT',
  ])
  @Roles('ADMIN', 'USER')
  @Post()
  async createComment(@Body() createCommentDto: CreateCommentDto) {
    const userId = this.clsService.get('userId') as string;

    if (!userId) {
      throw new AppError('HEADER_MISSING', 'User ID is missing from request');
    }

    const result = await this.createCommentUseCase.execute(
      userId,
      createCommentDto,
    );

    if (result.isErr()) throw result.error;

    return result.value;
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Chỉnh sửa bình luận',
    description: 'Chỉnh sửa nội dung bình luận của chính người dùng',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'HEADER_MISSING',
    'COMMENT_NOT_FOUND',
    'UNAUTHORIZED_USER',
    'INVALID_CONTENT',
    'CONTENT_TOO_LONG',
    'INVALID_STATUS',
  ])
  @Roles('ADMIN', 'USER')
  @Patch()
  async updateComment(@Body() updateCommentDto: UpdateCommentDto) {
    const userId = this.clsService.get('userId') as string;

    if (!userId) {
      throw new AppError('HEADER_MISSING', 'User ID is missing from request');
    }

    const result = await this.updateCommentUseCase.execute(
      userId,
      updateCommentDto,
    );

    if (result.isErr()) throw result.error;

    return result.value;
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Xóa bình luận',
    description:
      'Xóa bình luận (soft-delete nếu có câu trả lời, hard-delete nếu là nhánh lá)',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'HEADER_MISSING',
    'COMMENT_NOT_FOUND',
    'UNAUTHORIZED_USER',
  ])
  @Roles('ADMIN', 'USER')
  @Delete()
  async deleteComment(@Body() deleteCommentDto: DeleteCommentDto) {
    const userId = this.clsService.get('userId') as string;

    if (!userId) {
      throw new AppError('HEADER_MISSING', 'User ID is missing from request');
    }

    const result = await this.deleteCommentUseCase.execute(
      userId,
      deleteCommentDto.id,
    );

    if (result.isErr()) throw result.error;

    return result.value;
  }

  @ApiOperation({
    summary: 'Lấy danh sách bình luận gốc của tập phim',
    description:
      'Danh sách các bình luận cấp cao nhất của tập phim (công khai, hỗ trợ cursor pagination và sắp xếp)',
  })
  @ApiParam({
    name: 'episodeId',
    description: 'ID của tập phim (Episode UUID v4)',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiSuccessResponse({
    status: 200,
    model: CommentResponseDto,
    message: 'Get root comments successfully',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'INVALID_UUID',
    'VALIDATION_ERROR',
  ])
  @PublicRoute()
  @Get('episode/:episodeId')
  async getRootComment(
    @Query() getRootCommentDto: GetRootCommentDto,
    @Param('episodeId') episodeId: string,
  ) {
    const result = await this.getRootCommentUseCase.execute(
      episodeId,
      getRootCommentDto,
    );

    if (result.isErr()) throw result.error;

    return CommentMapper.toResponseDto(result.value);
  }

  @ApiOperation({
    summary: 'Lấy danh sách phản hồi của một bình luận',
    description:
      'Danh sách các câu trả lời trực thuộc bình luận gốc (công khai)',
  })
  @ApiSuccessResponse({
    status: 200,
    model: CommentResponseDto,
    message: 'Get reply comments successfully',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'INVALID_UUID',
    'INVALID_LIMIT_REPLY',
  ])
  @Get(':commentId/replies')
  async getReplyComment(
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Param('commentId') commentId: string,
  ) {
    const result = await this.getReplyCommentUseCase.execute(commentId, limit);

    if (result.isErr()) throw result.error;

    return CommentMapper.toResponseDto(result.value);
  }
}
