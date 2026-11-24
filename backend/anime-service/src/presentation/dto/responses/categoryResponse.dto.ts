import { ApiProperty } from '@nestjs/swagger';

export class CategoryResponseDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'UUID của thể loại',
  })
  id: string;

  @ApiProperty({
    example: 'Action',
    description: 'Tên/Tiêu đề thể loại',
  })
  title: string;

  @ApiProperty({
    example: 'Thể loại hành động, gay cấn và hồi hộp',
    nullable: true,
    description: 'Mô tả chi tiết thể loại',
  })
  description: string | null;

  constructor(id: string, title: string, description: string | null = null) {
    this.id = id;
    this.title = title;
    this.description = description;
  }
}
