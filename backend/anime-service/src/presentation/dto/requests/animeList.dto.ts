import { GetAnimeListInput } from '@application/usecase/anime/anime.contract';
import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class AnimeListDto implements GetAnimeListInput {
  @ApiPropertyOptional({
    enum: ['Winter', 'Spring', 'Summer', 'Fall'],
    example: 'Winter',
  })
  @IsOptional()
  @IsEnum(['Winter', 'Spring', 'Summer', 'Fall'], {
    message: 'Season must be Winter, Spring, Summer, or Fall',
  })
  season?: 'Winter' | 'Spring' | 'Summer' | 'Fall';

  @ApiPropertyOptional({
    type: [String],
    example: ['Action', 'Adventure'],
    description: 'Danh sách thể loại hoặc chuỗi phân tách bởi dấu phẩy',
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (!value) return undefined;
    if (Array.isArray(value)) return value;
    if (typeof value === 'string') {
      return value.includes(',')
        ? value.split(',').map((s) => s.trim())
        : [value.trim()];
    }
    return value;
  })
  @IsArray()
  @IsString({ each: true })
  categories?: string[];

  @ApiPropertyOptional({
    enum: ['COMING_SOON', 'CURRENT_SHOWING', 'COMPLETED'],
    example: 'CURRENT_SHOWING',
  })
  @IsOptional()
  @IsEnum(['COMING_SOON', 'CURRENT_SHOWING', 'COMPLETED'], {
    message: 'Status must be COMING_SOON, CURRENT_SHOWING, or COMPLETED',
  })
  status?: 'COMING_SOON' | 'CURRENT_SHOWING' | 'COMPLETED';

  @ApiPropertyOptional({ example: 2024, type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1900)
  year?: number;

  @ApiPropertyOptional({ example: 1, type: Number, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ example: 10, type: Number, default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;

  @ApiPropertyOptional({
    enum: ['latest', 'popular', 'rating'],
    example: 'latest',
  })
  @IsOptional()
  @IsEnum(['latest', 'popular', 'rating'], {
    message: 'Sort must be latest, popular, or rating',
  })
  sort?: 'latest' | 'popular' | 'rating';

  @ApiPropertyOptional({
    type: Boolean,
    description: 'Chỉ dành cho ADMIN: bao gồm cả anime chưa xuất bản',
  })
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  includeUnpublished?: boolean;

  constructor(
    season?: 'Winter' | 'Spring' | 'Summer' | 'Fall',
    categories?: string[],
    status?: 'COMING_SOON' | 'CURRENT_SHOWING' | 'COMPLETED',
    year?: number,
    page?: number,
    limit?: number,
    sort?: 'latest' | 'popular' | 'rating',
  ) {
    this.season = season;
    this.categories = categories;
    this.status = status;
    this.year = year;
    this.page = page;
    this.limit = limit;
    this.sort = sort;
  }
}
