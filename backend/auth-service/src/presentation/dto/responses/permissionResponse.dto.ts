import { IntersectionType } from '@nestjs/swagger';
import { CreatePermissionDto } from '../requests/createPermission.dto';
import { IdDto } from '@packages/api-docs';

export class PermissionResponseDto extends IntersectionType(
  CreatePermissionDto,
  IdDto,
) {}
