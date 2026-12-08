import {
  type IRoleRepository,
  ROLE_REPOSITORY_TOKEN,
} from '@domain/repositories/IRole.repository';
import { RoleId } from '@domain/value-objects/roleId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

@Injectable()
export class DeleteRoleUseCase {
  constructor(
    @Inject(ROLE_REPOSITORY_TOKEN)
    private readonly roleRepository: IRoleRepository,
  ) {}

  async execute(roleId: string): Promise<Result<number, AppError>> {
    // 1. check id
    const id = RoleId.create(roleId);

    if (id.isErr()) return err(id.error);

    // 2. check role
    const role = await this.roleRepository.findById(id.value);

    if (!role) {
      return ok(0);
    }

    if (role.getRoleName() === 'ADMIN') {
      const admin = await this.roleRepository.countAdminRole();

      if (admin === 1) {
        return err(
          new AppError(
            'DELETE_ROLE_FAILED',
            'The system has at least one administrator user',
          ),
        );
      }
    }

    const result = await this.roleRepository.deleteRoleById(id.value);

    return ok(result);
  }
}
