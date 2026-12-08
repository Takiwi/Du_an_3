import { Permission } from '@domain/entities/authorization/permission.entity';
import { UpdateRoleInput } from '@domain/entities/authorization/role.contract';
import {
  type IPermissionRepository,
  PERMISSION_REPOSITORY_TOKEN,
} from '@domain/repositories/IPermission.repository';
import {
  type IRoleRepository,
  ROLE_REPOSITORY_TOKEN,
} from '@domain/repositories/IRole.repository';
import { PermissionId } from '@domain/value-objects/permissionId.vo';
import { RoleId } from '@domain/value-objects/roleId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

@Injectable()
export class UpdateRoleInfoUseCase {
  constructor(
    @Inject(ROLE_REPOSITORY_TOKEN)
    private readonly roleRepository: IRoleRepository,
    @Inject(PERMISSION_REPOSITORY_TOKEN)
    private readonly permissionRepository: IPermissionRepository,
  ) {}

  async execute(
    roleId: string,
    dto: UpdateRoleInput,
  ): Promise<Result<void, AppError>> {
    // 1. check role
    const id = RoleId.create(roleId);

    if (id.isErr()) return err(id.error);

    const role = await this.roleRepository.findById(id.value);

    if (!role) {
      return err(
        new AppError('ROLE_NOT_FOUND', `Role has Id(${roleId}) not found`),
      );
    }

    // 2. check permissions (chỉ cập nhật khi caller gửi mảng permissions)
    let permissions: Permission[] | undefined;

    if (dto.permissions !== undefined) {
      if (dto.permissions.length > 0) {
        const uniqueIds = [...new Set(dto.permissions)];
        const combined = Result.combine(
          uniqueIds.map((permId) => PermissionId.create(permId)),
        );

        if (combined.isErr()) return err(combined.error);

        permissions = await this.permissionRepository.findManyById(
          combined.value,
        );

        if (permissions.length !== uniqueIds.length) {
          return err(new AppError('INVALID_PERMISSION', ''));
        }
      } else {
        permissions = [];
      }
    }

    // 3. update role and permission
    const countAdminRole = await this.roleRepository.countAdminRole();

    const updatedRole = role.update({
      name: dto.name,
      permissions,
      countAdminRole,
    });

    if (updatedRole.isErr()) return err(updatedRole.error);

    await this.roleRepository.updateRoleInfo(updatedRole.value);

    return ok();
  }
}
