import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty({
    example: 'Action',
    description: 'Tên thể loại (bắt buộc, duy nhất)',
  })
  @IsString({ message: 'Title must be a string' })
  @IsNotEmpty({ message: 'Title is required' })
  @MaxLength(255, { message: 'Title must not exceed 255 characters' })
  title: string;

  @ApiPropertyOptional({
    example: 'Thể loại hành động, gay cấn và hồi hộp',
    nullable: true,
    description: 'Mô tả chi tiết về thể loại',
  })
  @IsOptional()
  @IsString({ message: 'Description must be a string' })
  @MaxLength(1000, { message: 'Description must not exceed 1000 characters' })
  description: string | null;

  constructor(title: string, description: string | null = null) {
    this.title = title;
    this.description = description;
  }
}
