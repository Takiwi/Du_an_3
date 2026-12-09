import { ApiProperty } from '@nestjs/swagger';

export class RoleResponseDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @ApiProperty({ example: 'ADMIN', enum: ['ADMIN', 'USER'] })
  name: string;

  @ApiProperty({
    type: [String],
    example: ['123e4567-e89b-12d3-a456-426614174001'],
    description: 'Danh sách UUID của các permission thuộc role',
  })
  permissions: string[];

  constructor(id: string, name: string, permissions: string[] = []) {
    this.id = id;
    this.name = name;
    this.permissions = permissions;
  }
}
