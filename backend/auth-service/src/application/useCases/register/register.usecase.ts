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
  EVENT_FACTORY,
  type IEventFactory,
} from '@application/ports/IEventFactory.port';
import {
  type IOutboxEventRepository,
  OUTBOX_EVENT_TOKEN,
} from '@domain/repositories/IOutboxEvent.repository';
import { AUTH_SERVICE_EVENT } from '@packages/messaging';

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
    @Inject(EVENT_FACTORY)
    private readonly eventFactory: IEventFactory,
    @Inject(OUTBOX_EVENT_TOKEN)
    private readonly outboxEventRepository: IOutboxEventRepository,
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

    // 2. Load default USER role
    const defaultRole = await this.roleRepository.findByName('USER');

    if (!defaultRole) {
      return err(
        new AppError('ROLE_NOT_FOUND', "Default role 'USER' not found"),
      );
    }

    // 3. Create Account entity
    const accountResult = Account.baseEntity({
      email: dto.email,
      username: dto.username,
      password: dto.password,
      defaultRoleIds: [defaultRole.getRoleId().toString()],
    });

    if (accountResult.isErr()) {
      return err(accountResult.error);
    }

    const account = accountResult.value;

    // 3. Hash password
    const hashedPassword = await this.passwordHasher.hash(dto.password);

    // 4. update password
    account.updatePassword(hashedPassword);

    // 5. Build outbox event payload
    const payload = this.eventFactory.createdAccountEvent(account);
    if (payload.isErr()) {
      return err(payload.error);
    }

    // 6. Insert account + outbox event atomically inside one transaction
    let txResult: { roles: string[]; permissions: string[] };
    try {
      txResult = await this.unitOfWork.runInTransaction(async () => {
        const insertedAccount =
          await this.accountRepository.insertAccount(account);

        const roles = await this.roleRepository.findManyRoleAndPermissionByIds(
          insertedAccount.getRoleIds(),
        );

        if (roles.length === 0) {
          throw new AppError('ROLE_NOT_FOUND', `Account doesn't have any Role`);
        }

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

        await this.outboxEventRepository.insertOutboxEvent({
          aggregateId: insertedAccount.getId().toString(),
          aggregateType: 'AUTH',
          eventType: AUTH_SERVICE_EVENT.ACCOUNT_CREATED,
          payload: payload.value,
        });

        return { roles: accountRoles, permissions };
      });
    } catch (error) {
      if (error instanceof AppError) {
        return err(error);
      }
      throw error;
    }

    return ok({
      account,
      roles: txResult.roles,
      permissions: txResult.permissions,
    });
  }
}
