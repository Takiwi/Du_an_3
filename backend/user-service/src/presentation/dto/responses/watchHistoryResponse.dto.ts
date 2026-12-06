import { ApiProperty } from '@nestjs/swagger';
import { Pagination, PaginationDto } from '@packages/api-docs';

export class WatchHistoryItemResponseDto {
  @ApiProperty({
    description: 'ID của tập phim',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  episodeId!: string;

  @ApiProperty({
    type: String,
    nullable: true,
    description: 'Tiêu đề tập phim',
    example: 'Tập 1: Khởi đầu mới',
  })
  episodeTitle!: string | null;

  @ApiProperty({
    description: 'Số thứ tự của tập phim',
    example: 1,
  })
  episodeNumber!: number;

  @ApiProperty({
    type: String,
    nullable: true,
    description: 'URL hoặc ID ảnh thumbnail của tập phim',
    example: null,
  })
  thumbnail!: string | null;

  @ApiProperty({
    description: 'Tổng thời lượng tập phim (tính bằng giây)',
    example: 1440,
  })
  duration!: number;

  @ApiProperty({
    description: 'Thời điểm đã xem dở (tính bằng giây)',
    example: 320,
  })
  progressSeconds!: number;

  @ApiProperty({
    description: 'Đã xem hoàn tất tập phim hay chưa',
    example: false,
  })
  completed!: boolean;

  @ApiProperty({
    type: Date,
    nullable: true,
    description: 'Thời điểm xem gần nhất',
    example: '2026-12-05T15:00:00.000Z',
  })
  lastWatchAt!: Date | null;

  constructor(partial?: Partial<WatchHistoryItemResponseDto>) {
    Object.assign(this, partial);
  }
}

export class WatchHistoryListResponseDto {
  @ApiProperty({
    type: [WatchHistoryItemResponseDto],
    description: 'Danh sách lịch sử xem phim của người dùng',
  })
  items!: WatchHistoryItemResponseDto[];

  @ApiProperty({ type: PaginationDto, description: 'Thông tin phân trang' })
  pagination!: PaginationDto;

  constructor(items: WatchHistoryItemResponseDto[], pagination: Pagination) {
    this.items = items;
    this.pagination = pagination;
  }
}
