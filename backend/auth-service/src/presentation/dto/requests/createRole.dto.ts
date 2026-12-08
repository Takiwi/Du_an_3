import { CreateRoleInput } from '@application/useCases/role/createRole.usecase';
import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsString } from 'class-validator';

export class CreateRoleDto implements CreateRoleInput {
  @ApiProperty({ example: 'USER' })
  @IsString({ message: 'This must be a string' })
  name: string;

  @ApiProperty({ type: [String], example: [] })
  @IsArray({ message: 'This must be an array' })
  @IsString({ each: true, message: 'Each permission id must be a string' })
  permissions: string[];

  constructor(name: string, permissions: string[] = []) {
    this.name = name;
    this.permissions = permissions;
  }
}
