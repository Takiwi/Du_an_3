import { UpdateCommentInput } from '@application/useCases/comment/comment.contract';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class UpdateCommentDto implements UpdateCommentInput {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID của comment cần cập nhật',
  })
  @IsUUID('4', { message: 'id must be a valid UUID v4' })
  id: string;

  @ApiPropertyOptional({
    example: 'Nội dung bình luận sau khi chỉnh sửa',
    maxLength: 1000,
    description: 'Nội dung mới của bình luận',
  })
  @IsOptional()
  @IsString({ message: 'content must be a string' })
  @MaxLength(1000, { message: 'content must not exceed 1000 characters' })
  content?: string;

  @ApiPropertyOptional({
    enum: ['PUBLISHED', 'BANNED', 'DELETED'],
    example: 'PUBLISHED',
    description: 'Trạng thái của bình luận',
  })
  @IsOptional()
  @IsEnum(['PUBLISHED', 'BANNED', 'DELETED'], {
    message: 'status must be one of: PUBLISHED, BANNED, DELETED',
  })
  status?: string;

  constructor(id: string, status?: string, content?: string) {
    this.id = id;
    this.status = status;
    this.content = content;
  }
}
