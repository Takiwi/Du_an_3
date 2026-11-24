import { GetEpisodeListInput } from '@application/usecase/episode/episode.contract';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsUUID, Max, Min } from 'class-validator';

export class GetEpisodeListDto implements GetEpisodeListInput {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID của bộ anime',
  })
  @IsUUID('4', { message: 'animeId must be a valid UUID' })
  animeId: string;

  @ApiPropertyOptional({
    example: 1,
    type: Number,
    default: 1,
    description: 'Trang hiện tại',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({
    example: 10,
    type: Number,
    default: 10,
    description: 'Số lượng tập mỗi trang',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;

  constructor(animeId: string, page?: number, limit?: number) {
    this.animeId = animeId;
    this.page = page;
    this.limit = limit;
  }
}
