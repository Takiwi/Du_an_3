import { ApiProperty, IntersectionType, OmitType } from '@nestjs/swagger';
import { CreateAnimeDto } from '../requests/createAnime.dto';
import { IdDto } from '@packages/api-docs';
import { Pagination } from '@application/usecase/anime/anime.contract';

export class AnimeResponseDto extends IntersectionType(
  OmitType(CreateAnimeDto, [
    'isPublished',
    'franchiseName',
    'franchiseDescription',
  ] as const),
  IdDto,
) {}

export class PaginationDto implements Pagination {
  @ApiProperty({ example: 100, description: 'Tổng số phần tử' })
  total!: number;

  @ApiProperty({ example: 1, description: 'Trang hiện tại' })
  page!: number;

  @ApiProperty({ example: 10, description: 'Số phần tử mỗi trang' })
  limit!: number;

  @ApiProperty({ example: 10, description: 'Tổng số trang' })
  totalPages!: number;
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
