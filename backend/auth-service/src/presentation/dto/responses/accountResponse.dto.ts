import { AuthStatus } from '@generated/prisma/enums';
import { ApiProperty } from '@nestjs/swagger';
import { Pagination, PaginationDto } from '@packages/api-docs';

export class AccountItemResponseDto {
  @ApiProperty({
    format: 'uuid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({ format: 'email', example: 'user@example.com' })
  email: string;

  @ApiProperty({ example: 'anime_lover' })
  username: string;

  @ApiProperty({ enum: AuthStatus, example: AuthStatus.LOCKED })
  status: string;

  @ApiProperty({
    type: [String],
    example: ['123e4567-e89b-12d3-a456-426614174000'],
    description: 'Danh sách Role ID của tài khoản',
  })
  roleIds: string[];

  constructor(
    id: string,
    email: string,
    username: string,
    status: string,
    roleIds: string[],
  ) {
    this.id = id;
    this.email = email;
    this.username = username;
    this.status = status;
    this.roleIds = roleIds;
  }
}

export class AccountListResponseDto {
  @ApiProperty({
    type: [AccountItemResponseDto],
    description: 'Danh sách tài khoản',
  })
  items!: AccountItemResponseDto[];

  @ApiProperty({ type: PaginationDto, description: 'Thông tin phân trang' })
  pagination!: PaginationDto;

  constructor(items: AccountItemResponseDto[], pagination: Pagination) {
    this.items = items;
    this.pagination = pagination;
  }
}
