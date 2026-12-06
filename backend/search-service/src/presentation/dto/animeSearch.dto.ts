import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { AnimeSearchInput } from 'src/application/usecase/search.contract';

function transformStringArray(value: unknown): unknown {
  if (!value) return undefined;
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    return value.includes(',')
      ? value.split(',').map((s) => s.trim())
      : [value.trim()];
  }
  return value;
}

export class AnimeSearchQueryDto implements AnimeSearchInput {
  @ApiPropertyOptional({
    description: 'Từ khóa tìm kiếm theo tên anime',
    example: 'Naruto',
  })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({
    type: [String],
    description: 'Lọc theo danh sách tác giả hoặc chuỗi phân tách bởi dấu phẩy',
    example: ['Masashi Kishimoto'],
  })
  @IsOptional()
  @Transform(({ value }) => transformStringArray(value))
  @IsArray()
  @IsString({ each: true })
  author?: string[];

  @ApiPropertyOptional({
    type: [String],
    description: 'Lọc theo danh sách studio hoặc chuỗi phân tách bởi dấu phẩy',
    example: ['Pierrot'],
  })
  @IsOptional()
  @Transform(({ value }) => transformStringArray(value))
  @IsArray()
  @IsString({ each: true })
  studio?: string[];

  @ApiPropertyOptional({
    enum: ['Spring', 'Summer', 'Fall', 'Winter'],
    description: 'Lọc theo mùa phát hành',
    example: 'Fall',
  })
  @IsOptional()
  @IsEnum(['Spring', 'Summer', 'Fall', 'Winter'], {
    message: 'Season must be Spring, Summer, Fall, or Winter',
  })
  season?: string;

  @ApiPropertyOptional({
    type: Number,
    minimum: 1900,
    description: 'Lọc theo năm phát hành',
    example: 2024,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1900)
  releaseYear?: number;

  @ApiPropertyOptional({
    type: [String],
    description:
      'Lọc theo danh sách thể loại hoặc chuỗi phân tách bởi dấu phẩy',
    example: ['Action', 'Adventure'],
  })
  @IsOptional()
  @Transform(({ value }) => transformStringArray(value))
  @IsArray()
  @IsString({ each: true })
  categories?: string[];

  @ApiPropertyOptional({
    enum: ['COMING_SOON', 'CURRENT_SHOWING', 'COMPLETED'],
    description: 'Lọc theo trạng thái phát sóng',
    example: 'COMPLETED',
  })
  @IsOptional()
  @IsEnum(['COMING_SOON', 'CURRENT_SHOWING', 'COMPLETED'], {
    message: 'Status must be COMING_SOON, CURRENT_SHOWING, or COMPLETED',
  })
  status?: string;

  @ApiPropertyOptional({
    enum: ['TV_SHOW', 'MOVIE', 'OVE', 'SPECIAL'],
    description: 'Lọc theo định dạng anime',
    example: 'TV_SHOW',
  })
  @IsOptional()
  @IsEnum(['TV_SHOW', 'MOVIE', 'OVE', 'SPECIAL'], {
    message: 'Type must be TV_SHOW, MOVIE, OVE, or SPECIAL',
  })
  type?: string;

  @ApiPropertyOptional({
    type: Number,
    default: 1,
    minimum: 1,
    description: 'Số trang hiện tại',
    example: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({
    type: Number,
    default: 10,
    minimum: 1,
    maximum: 100,
    description: 'Số lượng kết quả mỗi trang',
    example: 10,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;

  @ApiPropertyOptional({
    enum: ['newest', 'oldest', 'popular', 'rating'],
    default: 'newest',
    description: 'Tiêu chí sắp xếp kết quả tìm kiếm',
    example: 'newest',
  })
  @IsOptional()
  @IsIn(['newest', 'oldest', 'popular', 'rating'], {
    message: 'Sort must be newest, oldest, popular, or rating',
  })
  sort?: 'newest' | 'oldest' | 'popular' | 'rating';
}
