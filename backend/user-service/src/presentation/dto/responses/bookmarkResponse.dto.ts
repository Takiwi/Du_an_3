import { ApiProperty } from '@nestjs/swagger';
import { Pagination, PaginationDto } from '@packages/api-docs';

export class BookmarkItemResponseDto {
  @ApiProperty({
    description: 'ID của anime',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id!: string;

  @ApiProperty({
    description: 'Tiêu đề anime',
    example: 'Solo Leveling',
  })
  title!: string;

  @ApiProperty({
    description: 'URL hoặc ID poster của anime',
    nullable: true,
    example: null,
  })
  poster!: string | null;

  @ApiProperty({
    description: 'Thời gian cập nhật',
    nullable: true,
    example: '2026-11-25T12:00:00.000Z',
  })
  updateAt!: Date | null;

  constructor(partial?: Partial<BookmarkItemResponseDto>) {
    Object.assign(this, partial);
  }
}

export class BookmarkListResponseDto {
  @ApiProperty({
    type: [BookmarkItemResponseDto],
    description: 'Danh sách anime đã bookmark',
  })
  items!: BookmarkItemResponseDto[];

  @ApiProperty({ type: PaginationDto, description: 'Thông tin phân trang' })
  pagination!: PaginationDto;

  constructor(items: BookmarkItemResponseDto[], pagination: Pagination) {
    this.items = items;
    this.pagination = pagination;
  }
}
