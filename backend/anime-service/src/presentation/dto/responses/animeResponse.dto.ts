import { ApiProperty, IntersectionType, OmitType } from '@nestjs/swagger';
import { CreateAnimeDto } from '../requests/createAnime.dto';
import { IdDto, Pagination, PaginationDto } from '@packages/api-docs';

export class AnimeResponseDto extends IntersectionType(
  OmitType(CreateAnimeDto, [
    'isPublished',
    'franchiseName',
    'franchiseDescription',
    'totalEpisodes',
  ] as const),
  IdDto,
) {
  @ApiProperty({
    example: 'https://d31hqr84vlcjuz.cloudfront.net/posters/anime-1.jpg',
    nullable: true,
    description: 'Đường dẫn ảnh poster tỷ lệ 2:3',
  })
  poster: string | null;

  @ApiProperty({
    example: 'https://d31hqr84vlcjuz.cloudfront.net/banners/anime-1.jpg',
    nullable: true,
    description: 'Đường dẫn ảnh banner nền ngang 16:9',
  })
  banner: string | null;

  @ApiProperty({
    type: Number,
    example: 24,
    nullable: true,
    description: 'Tổng số tập dự kiến của bộ phim',
  })
  totalEpisodes: number | null;

  @ApiProperty({
    type: Boolean,
    example: true,
    description: 'Trạng thái hiển thị của Anime',
  })
  isPublished: boolean;

  constructor(
    poster: string | null,
    banner: string | null,
    totalEpisodes: number | null,
    isPublished: boolean,
  ) {
    super();
    this.poster = poster;
    this.banner = banner;
    this.totalEpisodes = totalEpisodes;
    this.isPublished = isPublished;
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
