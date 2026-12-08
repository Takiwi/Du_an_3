import { RoleId } from '@domain/value-objects/roleId.vo';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import { BaseRole, PureRole, UpdateRoleProps } from './role.contract';
import { Permission } from './permission.entity';

export class Role {
  private readonly id: RoleId;
  private name: string;
  private permission: Permission[];

  private constructor(id: RoleId, name: string, permission: Permission[]) {
    this.id = id;
    this.name = name;
    this.permission = permission;
  }

  static create(props: BaseRole): Result<Role, AppError> {
    if (!['ADMIN', 'USER'].includes(props.name)) {
      return err(new AppError('INVALID_ROLE', `Role ${props.name} is invalid`));
    }

    let roleId: RoleId;
    if (props.id) {
      const parsedId = RoleId.create(props.id);
      if (parsedId.isErr()) return err(parsedId.error);
      roleId = parsedId.value;
    } else {
      roleId = RoleId.createId();
    }

    return ok(new Role(roleId, props.name, props.permissions));
  }

  static reconstitute(props: PureRole) {
    const id = RoleId.reconstitute(props.id);

    const permissions = props.permissions.map(({ id, action, resource }) =>
      Permission.reconstitute({ id, action, resource }),
    );

    return new Role(id, props.name, permissions);
  }

  getRoleId() {
    return this.id;
  }

  getRoleName() {
    return this.name;
  }

  updateRoleName(name: string) {
    this.name = name;
  }

  getPermission() {
    return this.permission;
  }

  update(props: UpdateRoleProps): Result<Role, AppError> {
    const nextName = props.name ?? this.name;

    if (
      props.countAdminRole === 1 &&
      this.getRoleName() === 'ADMIN' &&
      nextName !== this.getRoleName()
    ) {
      return err(
        new AppError(
          'UPDATE_ROLE_FAILED',
          'The system has at least one administrator user',
        ),
      );
    }

    if (!['ADMIN', 'USER'].includes(nextName)) {
      return err(new AppError('INVALID_ROLE', `Role ${nextName} is invalid`));
    }

    const nextPermissions = props.permissions ?? this.permission;

    return ok(new Role(this.id, nextName, nextPermissions));
  }
}
