import { GetAccountListInput } from '@application/useCases/account/account.contract';
import { AuthStatus } from '@generated/prisma/enums';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, Max, Min } from 'class-validator';

export class GetList implements GetAccountListInput {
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
    description: 'Số lượng tài khoản mỗi trang (1-100)',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'limit must be an integer' })
  @Min(1, { message: 'limit must be at least 1' })
  @Max(100, { message: 'limit must not exceed 100' })
  limit?: number;

  @ApiPropertyOptional({
    enum: AuthStatus,
    default: AuthStatus.LOCKED,
    example: AuthStatus.LOCKED,
    description: 'Lọc theo trạng thái tài khoản',
  })
  @IsOptional()
  @IsEnum(AuthStatus, {
    message: 'status must be LOCKED, EMAIL_UNVERIFIED, or VERIFIED',
  })
  status?: 'LOCKED' | 'EMAIL_UNVERIFIED' | 'VERIFIED';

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

  constructor(
    page?: number,
    limit?: number,
    status?: 'LOCKED' | 'EMAIL_UNVERIFIED' | 'VERIFIED',
    sort?: 'newest' | 'oldest',
  ) {
    this.limit = limit;
    this.page = page;
    this.status = status;
    this.sort = sort;
  }
}
