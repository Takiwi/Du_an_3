import {
  ACCOUNT_REPOSITORY_TOKEN,
  type IAccountRepository,
} from '@domain/repositories/IAccount.repository';
import {
  type IRoleRepository,
  ROLE_REPOSITORY_TOKEN,
} from '@domain/repositories/IRole.repository';
import { AccountId } from '@domain/value-objects/accountId.vo';
import { RoleId } from '@domain/value-objects/roleId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

@Injectable()
export class AssignRoleUseCase {
  constructor(
    @Inject(ROLE_REPOSITORY_TOKEN)
    private readonly roleRepository: IRoleRepository,
    @Inject(ACCOUNT_REPOSITORY_TOKEN)
    private readonly accountRepository: IAccountRepository,
  ) {}

  async execute(
    userId: string,
    roleIds: string[],
  ): Promise<Result<void, AppError>> {
    // 1. check account
    const userIdResult = AccountId.create(userId);
    if (userIdResult.isErr()) return err(userIdResult.error);

    const account = await this.accountRepository.findById(userIdResult.value);

    if (!account) {
      return err(
        new AppError('ACCOUNT_NOT_FOUND', `Account (${userId}) not found`),
      );
    }

    // 2. validate & deduplicate roleIds
    const uniqueRoleIds = [...new Set(roleIds)];
    if (uniqueRoleIds.length === 0) {
      return err(
        new AppError(
          'VALIDATION_ERROR',
          'Account must be assigned at least one role',
        ),
      );
    }

    const parsedRoleIdsResult = Result.combine(
      uniqueRoleIds.map((id) => RoleId.create(id)),
    );
    if (parsedRoleIdsResult.isErr()) return err(parsedRoleIdsResult.error);

    const roles = await this.roleRepository.findManyRoleAndPermissionByIds(
      parsedRoleIdsResult.value,
    );

    if (roles.length !== uniqueRoleIds.length) {
      const foundIds = new Set(roles.map((r) => r.getRoleId().toString()));
      const missingIds = uniqueRoleIds.filter((id) => !foundIds.has(id));
      return err(
        new AppError(
          'ROLE_NOT_FOUND',
          `Role(s) not found: ${missingIds.join(', ')}`,
        ),
      );
    }

    // 3. update account roles (supports multiple roles per account)
    const newRoleAccount = account.update({
      roleIds: roles.map((role) => role.getRoleId().toString()),
    });

    if (newRoleAccount.isErr()) return err(newRoleAccount.error);

    await this.accountRepository.updateAccount(newRoleAccount.value);

    return ok();
  }
}
