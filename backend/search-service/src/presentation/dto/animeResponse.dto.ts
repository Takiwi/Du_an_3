import { ApiProperty } from '@nestjs/swagger';
import { Pagination, PaginationDto } from '@packages/api-docs';

export class AnimeResponseDto {
  @ApiProperty({
    description: 'ID của anime',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id!: string;

  @ApiProperty({
    description: 'Tên anime',
    example: 'Solo Leveling',
  })
  title!: string;

  @ApiProperty({
    type: [String],
    description: 'Danh sách tác giả',
    example: ['Chugong'],
  })
  author!: string[];

  @ApiProperty({
    type: [String],
    description: 'Danh sách studio sản xuất',
    example: ['A-1 Pictures'],
  })
  studio!: string[];

  @ApiProperty({
    type: Number,
    nullable: true,
    description: 'Năm phát hành',
    example: 2024,
  })
  releaseYear!: number | null;

  @ApiProperty({
    enum: ['Spring', 'Summer', 'Fall', 'Winter'],
    description: 'Mùa phát hành',
    example: 'Winter',
  })
  season!: string;

  @ApiProperty({
    type: [String],
    description: 'Danh sách thể loại',
    example: ['Action', 'Fantasy'],
  })
  categories!: string[];

  @ApiProperty({
    enum: ['COMING_SOON', 'CURRENT_SHOWING', 'COMPLETED'],
    description: 'Trạng thái phát sóng',
    example: 'COMPLETED',
  })
  status!: string;

  @ApiProperty({
    enum: ['TV_SHOW', 'MOVIE', 'OVE', 'SPECIAL'],
    description: 'Định dạng anime',
    example: 'TV_SHOW',
  })
  type!: string;

  @ApiProperty({
    description: 'Tổng lượt xem',
    example: 125000,
  })
  views!: number;

  @ApiProperty({
    description: 'Điểm đánh giá trung bình',
    example: 8.7,
  })
  rating!: number;

  @ApiProperty({
    type: String,
    nullable: true,
    description: 'Đường dẫn ảnh poster của anime',
    example: 'images/poster/123e4567-e89b-12d3-a456-426614174000/',
  })
  poster!: string | null;

  constructor(partial?: Partial<AnimeResponseDto>) {
    Object.assign(this, partial);
  }
}

export class AnimeListResponseDto {
  @ApiProperty({ type: [AnimeResponseDto], description: 'Danh sách anime' })
  items!: AnimeResponseDto[];

  @ApiProperty({ type: PaginationDto, description: 'Thông tin phân trang' })
  pagination!: PaginationDto;

  constructor(items: AnimeResponseDto[], pagination: Pagination) {
    this.items = items;
    this.pagination = pagination;
  }
}
