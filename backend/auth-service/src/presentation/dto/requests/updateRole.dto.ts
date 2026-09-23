import { ApiProperty, PartialType } from '@nestjs/swagger';
import { CreateRoleDto } from './createRole.dto';
import { IsArray, IsString } from 'class-validator';
import { UpdateRoleProps } from '@domain/entities/authorization/role.contract';

export class UpdateRoleDto
  extends PartialType(CreateRoleDto)
  implements UpdateRoleProps
{
  @ApiProperty({ type: [String], example: ['nestjs', 'typescript'] })
  @IsArray({ message: 'This must be a array' })
  @IsString({ each: true, message: `This must be a string array` })
  permission: string[];

  constructor(permission: string[]) {
    super();
    this.permission = permission;
  }
}
