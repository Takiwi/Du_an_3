import { GetCommentInput } from '@application/useCases/comment/comment.contract';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsUUID, Max, Min } from 'class-validator';

export class GetRootCommentDto implements GetCommentInput {
  @ApiPropertyOptional({
    type: Number,
    default: 10,
    minimum: 1,
    maximum: 50,
    description: 'Số lượng bình luận gốc mỗi lần tải',
    example: 10,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'limit must be an integer' })
  @Min(1, { message: 'limit must be at least 1' })
  @Max(50, { message: 'limit must not exceed 50' })
  limit?: number = 10;

  @ApiPropertyOptional({
    type: String,
    format: 'uuid',
    description: 'Con trỏ UUID của bình luận cuối cùng ở trang trước',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsUUID('4', { message: 'cursor must be a valid UUID v4' })
  cursor?: string;

  @ApiPropertyOptional({
    enum: ['newest', 'oldest'],
    default: 'newest',
    description: 'Thứ tự sắp xếp bình luận theo thời gian tạo',
    example: 'newest',
  })
  @IsOptional()
  @IsIn(['newest', 'oldest'], {
    message: 'sort must be either newest or oldest',
  })
  sort?: 'newest' | 'oldest' = 'newest';
}
