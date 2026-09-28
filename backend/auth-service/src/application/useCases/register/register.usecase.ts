import { Inject, Injectable } from '@nestjs/common';
import {
  type IAccountRepository,
  ACCOUNT_REPOSITORY_TOKEN,
} from '@domain/repositories/IAccount.repository';
import {
  type IPasswordHasher,
  PASSWORD_HASHER_TOKEN,
} from '../../ports/IPasswordHasher.port';
import { Account } from '@domain/entities/account/account.entity';
import { AppError } from '@packages/pattern';
import { ok, err, Result } from 'neverthrow';
import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import {
  RegisterInputUseCase,
  RegisterOutputUseCase,
} from './register.contract';
import {
  type IRoleRepository,
  ROLE_REPOSITORY_TOKEN,
} from '@domain/repositories/IRole.repository';
import {
  type IUserFacade,
  USER_FACADE_TOKEN,
} from '@application/ports/IUserFacade.port';

@Injectable()
export class RegisterUseCase {
  constructor(
    @Inject(ACCOUNT_REPOSITORY_TOKEN)
    private readonly accountRepository: IAccountRepository,
    @Inject(PASSWORD_HASHER_TOKEN)
    private readonly passwordHasher: IPasswordHasher,
    @Inject(ROLE_REPOSITORY_TOKEN)
    private readonly roleRepository: IRoleRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
    @Inject(USER_FACADE_TOKEN)
    private readonly userEvent: IUserFacade,
  ) {}

  async execute(
    dto: RegisterInputUseCase,
  ): Promise<Result<RegisterOutputUseCase, AppError>> {
    // 1. Create Account entity
    const accountResult = Account.baseEntity({
      email: dto.email,
      password: dto.password,
    });

    if (accountResult.isErr()) {
      return err(accountResult.error);
    }

    const account = accountResult.value;

    // 2. Hash password
    const hashedPassword = await this.passwordHasher.hash(dto.password);

    // 3. update password
    account.updatePassword(hashedPassword);

    const result = await this.unitOfWork.runInTransaction(async () => {
      // 4. Insert account
      await this.accountRepository.insertAccount(account);

      // 5. get roles and permissions
      const roles = await this.roleRepository.findManyRoleAndPermissionById(
        account.getRole(),
      );

      if (roles.length === 0)
        return err(
          new AppError('ROLE_NOT_FOUND', `Account doesn't have any Role`),
        );

      const accountRoles = roles.map((role) => role.getRoleName());

      const permissions = [
        ...new Set(
          roles.flatMap((role) =>
            role
              .getPermission()
              .map((pr) => `${pr.getResource()}:${pr.getAction()}`),
          ),
        ),
      ];

      return ok({ roles: accountRoles, permissions });
    });

    if (result.isErr()) {
      return err(result.error);
    }

    // 6. sent event
    this.userEvent.createUserProfile(account);

    return ok({
      account: account,
      roles: result.value.roles,
      permissions: result.value.permissions,
    });
  }
}
