import { Permission } from '@domain/entities/authorization/permission.entity';
import { Role } from '@domain/entities/authorization/role.entity';
import {
  type IPermissionRepository,
  PERMISSION_REPOSITORY_TOKEN,
} from '@domain/repositories/IPermission.repository';
import {
  type IRoleRepository,
  ROLE_REPOSITORY_TOKEN,
} from '@domain/repositories/IRole.repository';
import { PermissionId } from '@domain/value-objects/permissionId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

export interface CreateRoleInput {
  name: string;
  permissions: string[];
}

@Injectable()
export class CreateRoleUseCase {
  constructor(
    @Inject(ROLE_REPOSITORY_TOKEN)
    private readonly roleRepository: IRoleRepository,
    @Inject(PERMISSION_REPOSITORY_TOKEN)
    private readonly permissionRepository: IPermissionRepository,
    @Inject(LOGGER_TOKEN) private readonly logger: ILogger,
  ) {}

  async execute(dto: CreateRoleInput): Promise<Result<Role, AppError>> {
    // 1. check permissions
    let permissions: Permission[] = [];

    if (dto.permissions.length > 0) {
      const uniqueIds = [...new Set(dto.permissions)];
      const permissionIds = Result.combine(
        uniqueIds.map((id) => PermissionId.create(id)),
      );

      if (permissionIds.isErr()) return err(permissionIds.error);

      permissions = await this.permissionRepository.findManyById(
        permissionIds.value,
      );

      if (permissions.length !== uniqueIds.length) {
        return err(new AppError('INVALID_PERMISSION', ''));
      }
    }

    // 2. check role business rule
    const role = Role.create({
      name: dto.name,
      permissions,
    });

    if (role.isErr()) return err(role.error);

    const result = await this.roleRepository.insertRoleAndPermissions(
      role.value,
    );

    this.logger.info(`Number of new roles added: ${result}`);
    return ok(role.value);
  }
}
