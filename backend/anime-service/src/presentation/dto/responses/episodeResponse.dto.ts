import { ApiProperty } from '@nestjs/swagger';
import { Pagination, PaginationDto } from '@packages/api-docs';

export class EpisodeResponseDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'UUID of the episode',
  })
  id: string;

  @ApiProperty({
    example: 'Episode 1: The Beginning',
    nullable: true,
    description: 'Title of the episode',
  })
  title: string | null;

  @ApiProperty({ example: 1, description: 'Episode sequence number' })
  episodeNumber: number;

  @ApiProperty({
    example: 'media-asset-uuid-1234',
    nullable: true,
    description: 'Media asset ID of the video',
  })
  videoMediaId: string | null;

  @ApiProperty({
    example: 1440,
    nullable: true,
    description: 'Duration in seconds',
  })
  duration: number | null;

  @ApiProperty({
    example: 'READY',
    description:
      'Status of the episode (DRAFT, PROCESSING, READY, PUBLISHED, FAILED)',
  })
  status: string;

  @ApiProperty({
    example: 'https://d31hqr84vlcjuz.cloudfront.net/thumbnails/ep1.jpg',
    nullable: true,
    description: 'Ảnh thumbnail xem trước của tập phim',
  })
  thumbnail: string | null;

  constructor(
    id: string,
    title: string | null,
    episodeNumber: number,
    videoMediaId: string | null,
    duration: number | null,
    status: string,
    thumbnail: string | null,
  ) {
    this.id = id;
    this.title = title;
    this.episodeNumber = episodeNumber;
    this.videoMediaId = videoMediaId;
    this.duration = duration;
    this.status = status;
    this.thumbnail = thumbnail;
  }
}

export class EpisodeListResponseDto {
  @ApiProperty({ type: [EpisodeResponseDto], description: 'Danh sách episode' })
  items!: EpisodeResponseDto[];

  @ApiProperty({ type: PaginationDto, description: 'Thông tin phân trang' })
  pagination!: PaginationDto;

  constructor(items: EpisodeResponseDto[], pagination: Pagination) {
    this.items = items;
    this.pagination = pagination;
  }
}
