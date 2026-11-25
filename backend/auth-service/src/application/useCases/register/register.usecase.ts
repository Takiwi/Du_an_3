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
import { Username } from '@domain/value-objects/username.vo';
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
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';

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
    @Inject(LOGGER_TOKEN)
    private readonly logger: ILogger,
  ) {}

  async execute(
    dto: RegisterInputUseCase,
  ): Promise<Result<RegisterOutputUseCase, AppError>> {
    // 1. check email
    const isExists = await this.accountRepository.findByEmail(dto.email);

    if (isExists) {
      return err(
        new AppError(
          'ACCOUNT_ALREADY_EXISTED',
          `Account ${dto.email} is already existed`,
        ),
      );
    }

    // 1.1 check username format and blacklist
    const usernameResult = Username.create(dto.username);

    if (usernameResult.isErr()) {
      return err(usernameResult.error);
    }

    // 1.2 check username in database
    const isUsernameExists = await this.accountRepository.findByUsername(
      usernameResult.value.toString(),
    );

    if (isUsernameExists) {
      return err(
        new AppError(
          'USERNAME_ALREADY_EXISTS',
          `Username ${dto.username} is already taken`,
        ),
      );
    }

    // 2. Create Account entity
    const accountResult = Account.baseEntity({
      email: dto.email,
      username: dto.username,
      password: dto.password,
    });

    if (accountResult.isErr()) {
      return err(accountResult.error);
    }

    console.log(`TEST 2`);

    const account = accountResult.value;

    // 3. Hash password
    const hashedPassword = await this.passwordHasher.hash(dto.password);

    // 4. update password
    account.updatePassword(hashedPassword);

    const result = await this.unitOfWork.runInTransaction(async () => {
      // 5. Insert account
      const insertedAccount =
        await this.accountRepository.insertAccount(account);

      // 6. get roles and permissions
      const roles = await this.roleRepository.findManyRoleAndPermissionByName(
        insertedAccount.getRole(),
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

    // 7. sent event
    const event = this.userEvent.createUserProfile(account);

    if (event.isErr()) {
      return err(event.error);
    }

    return ok({
      account: account,
      roles: result.value.roles,
      permissions: result.value.permissions,
    });
  }
}
