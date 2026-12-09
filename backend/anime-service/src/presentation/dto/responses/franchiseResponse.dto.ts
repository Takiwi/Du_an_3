import { ApiProperty } from '@nestjs/swagger';
import { Pagination, PaginationDto } from '@packages/api-docs';

export class FranchiseResponseDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'UUID of the franchise',
  })
  id: string;

  @ApiProperty({ example: 'Fate Series', description: 'Name of the franchise' })
  name: string;

  @ApiProperty({
    type: [String],
    example: ['123e4567-e89b-12d3-a456-426614174000'],
    description: 'List of anime UUIDs in the franchise',
  })
  anime: string[];

  constructor(id: string, name: string, anime: string[]) {
    this.id = id;
    this.name = name;
    this.anime = anime;
  }
}

export class FranchiseListResponseDto {
  @ApiProperty({
    type: [FranchiseResponseDto],
    description: 'Danh sách franchise',
  })
  items!: FranchiseResponseDto[];

  @ApiProperty({ type: PaginationDto, description: 'Thông tin phân trang' })
  pagination!: PaginationDto;

  constructor(items: FranchiseResponseDto[], pagination: Pagination) {
    this.items = items;
    this.pagination = pagination;
  }
}
