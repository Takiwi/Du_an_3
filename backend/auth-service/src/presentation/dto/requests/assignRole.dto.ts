import { ApiProperty } from '@nestjs/swagger';
import { ArrayNotEmpty, ArrayUnique, IsArray, IsUUID } from 'class-validator';

export class AssignRoleDto {
  @ApiProperty({
    type: [String],
    format: 'uuid',
    example: ['123e4567-e89b-12d3-a456-426614174000'],
    description: 'Danh sách UUID các Role muốn gán cho tài khoản',
  })
  @IsArray({ message: 'roleIds must be an array' })
  @ArrayNotEmpty({ message: 'roleIds must contain at least one role ID' })
  @ArrayUnique({ message: 'roleIds must not contain duplicate role IDs' })
  @IsUUID('4', { each: true, message: 'Each roleId must be a valid UUID' })
  roleIds: string[];

  constructor(roleIds: string[]) {
    this.roleIds = roleIds;
  }
}
