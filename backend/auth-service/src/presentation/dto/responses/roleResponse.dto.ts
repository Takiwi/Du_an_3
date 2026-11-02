import { IntersectionType } from '@nestjs/swagger';
import { IdDto } from '@packages/api-docs';
import { CreateRoleDto } from '../requests/createRole.dto';

export class RoleResponseDto extends IntersectionType(CreateRoleDto, IdDto) {}
