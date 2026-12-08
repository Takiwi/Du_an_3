import { ROLE } from '@domain/entities/authorization/role.contract';
import { Role } from '@domain/entities/authorization/role.entity';
import { RoleId } from '@domain/value-objects/roleId.vo';

export const ROLE_REPOSITORY_TOKEN = 'IRoleRepository';

export interface IRoleRepository {
  findAll(): Promise<Role[]>;
  findById(roleId: RoleId): Promise<Role | null>;
  findByName(name: string): Promise<Role | null>;
  findManyRoleAndPermissionByName(names: ROLE[]): Promise<Role[]>;

  deleteRoleById(roleId: RoleId): Promise<number>;

  updateRoleInfo(role: Role): Promise<void>;

  insertRoleAndPermissions(role: Role): Promise<number>;

  countAdminRole(): Promise<number>;

  findManyRoleAndPermissionByIds(roleIds: RoleId[]): Promise<Role[]>;
}
