import { CreateCommentInput } from '@application/useCases/comment/comment.contract';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class CreateCommentDto implements CreateCommentInput {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID của tập phim (Episode)',
  })
  @IsUUID('4', { message: 'episodeId must be a valid UUID v4' })
  episodeId: string;

  @ApiPropertyOptional({
    example: null,
    nullable: true,
    description:
      'ID của comment được reply (nếu là comment gốc thì truyền null)',
  })
  @IsOptional()
  @IsUUID('4', { message: 'replyToCommentId must be a valid UUID v4' })
  replyToCommentId: string | null;

  @ApiProperty({
    example: 'Tập phim này đỉnh quá!',
    maxLength: 1000,
    description: 'Nội dung bình luận (tối đa 1000 ký tự)',
  })
  @IsString({ message: 'content must be a string' })
  @IsNotEmpty({ message: 'content must not be empty' })
  @MaxLength(1000, { message: 'content must not exceed 1000 characters' })
  content: string;

  constructor(
    episodeId: string,
    replyToCommentId: string | null,
    content: string,
  ) {
    this.episodeId = episodeId;
    this.replyToCommentId = replyToCommentId;
    this.content = content;
  }
}
