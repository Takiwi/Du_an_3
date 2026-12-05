import {
  CommentInfo,
  GetCommentOutput,
} from '@application/useCases/comment/comment.contract';
import { ApiProperty } from '@nestjs/swagger';

export class CommentItemResponseDto implements CommentInfo {
  @ApiProperty({
    description: 'ID của bình luận',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id!: string;

  @ApiProperty({
    description: 'ID của người bình luận',
    example: '123e4567-e89b-12d3-a456-426614174001',
  })
  userId!: string;

  @ApiProperty({
    description: 'Tên hiển thị của người bình luận',
    example: 'Tan Ho',
  })
  displayName!: string;

  @ApiProperty({
    description: 'Username của người bình luận',
    example: 'tanho',
  })
  username!: string;

  @ApiProperty({
    type: String,
    nullable: true,
    description: 'Đường dẫn hoặc ID ảnh đại diện của người bình luận',
    example: null,
  })
  avatar!: string | null;

  @ApiProperty({
    type: Date,
    nullable: true,
    description: 'Thời điểm cập nhật thông tin người dùng',
    example: '2026-12-05T12:00:00.000Z',
  })
  updateAt!: Date | null;

  @ApiProperty({
    description: 'Nội dung bình luận',
    example: 'Tập này hay quá!',
  })
  content!: string;

  @ApiProperty({
    enum: ['PUBLISHED', 'BANNED', 'DELETED'],
    description: 'Trạng thái bình luận',
    example: 'PUBLISHED',
  })
  status!: string;

  @ApiProperty({
    type: Date,
    nullable: true,
    description: 'Thời điểm chỉnh sửa bình luận (null nếu chưa chỉnh sửa)',
    example: null,
  })
  editedAt!: Date | null;

  constructor(partial?: Partial<CommentItemResponseDto>) {
    Object.assign(this, partial);
  }
}

export class CommentResponseDto implements GetCommentOutput {
  @ApiProperty({
    type: [CommentItemResponseDto],
    description: 'Danh sách bình luận',
  })
  items!: CommentItemResponseDto[];

  @ApiProperty({
    type: String,
    nullable: true,
    description: 'Con trỏ cho trang tiếp theo (null nếu không còn dữ liệu)',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  nextCursor!: string | null;

  @ApiProperty({
    description: 'Còn bình luận tiếp theo hay không',
    example: false,
  })
  hasMore!: boolean;

  constructor(
    items: CommentItemResponseDto[],
    nextCursor: string | null,
    hasMore: boolean,
  ) {
    this.items = items;
    this.nextCursor = nextCursor;
    this.hasMore = hasMore;
  }
}
