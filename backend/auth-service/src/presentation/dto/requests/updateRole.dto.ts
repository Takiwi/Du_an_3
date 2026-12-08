import { PartialType } from '@nestjs/swagger';
import { CreateRoleDto } from './createRole.dto';
import { UpdateRoleInput } from '@domain/entities/authorization/role.contract';

export class UpdateRoleDto
  extends PartialType(CreateRoleDto)
  implements UpdateRoleInput {}
