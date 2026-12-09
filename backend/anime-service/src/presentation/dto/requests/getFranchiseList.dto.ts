import { GetFranchiseListInput } from '@application/usecase/franchise/franchise.contract';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, Max, Min } from 'class-validator';

export class GetFranchiseList implements GetFranchiseListInput {
  @ApiPropertyOptional({
    example: 1,
    type: Number,
    default: 1,
    description: 'Số trang hiện tại (từ 1)',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'page must be an integer' })
  @Min(1, { message: 'page must be at least 1' })
  page?: number;

  @ApiPropertyOptional({
    example: 10,
    type: Number,
    default: 10,
    description: 'Số lượng franchise mỗi trang (1-100)',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'limit must be an integer' })
  @Min(1, { message: 'limit must be at least 1' })
  @Max(100, { message: 'limit must not exceed 100' })
  limit?: number;

  @ApiPropertyOptional({
    enum: ['newest', 'oldest'],
    default: 'newest',
    example: 'newest',
    description: 'Sắp xếp theo thời gian tạo',
  })
  @IsOptional()
  @IsEnum(['newest', 'oldest'], {
    message: 'sort must be newest or oldest',
  })
  sort?: 'newest' | 'oldest';
}
