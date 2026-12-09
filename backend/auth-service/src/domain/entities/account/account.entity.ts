import { AccountStatus } from '../../value-objects/accountStatus.vo';
import { AccountId } from '../../value-objects/accountId.vo';
import { Password } from '../../value-objects/password.vo';
import { Username } from '../../value-objects/username.vo';
import { AppError } from '@packages/pattern';
import { ok, err, Result } from 'neverthrow';
import {
  BaseAccount,
  PureAccount,
  FullAccount,
  AccountUpdateInput,
} from './account.contract';
import { RoleId } from '@domain/value-objects/roleId.vo';

export class Account {
  private readonly id: AccountId;
  private email: string;
  private username: Username;
  private password: Password;
  private status: AccountStatus;
  private roleIds: RoleId[];

  private constructor(
    id: AccountId,
    email: string,
    username: Username,
    password: Password,
    status: AccountStatus,
    roleIds: RoleId[],
  ) {
    this.id = id;
    this.email = email;
    this.username = username;
    this.password = password;
    this.status = status;
    this.roleIds = roleIds;
  }

  static create(props: FullAccount): Result<Account, AppError> {
    const accountId = props.id
      ? AccountId.reconstitute(props.id)
      : AccountId.createId();

    const usernameResult = Username.create(props.username);
    if (usernameResult.isErr()) {
      return err(usernameResult.error);
    }

    const accountStatus = AccountStatus.create(props.status);

    if (accountStatus.isErr()) return err(accountStatus.error);

    const password = Password.create(props.password);

    if (password.isErr()) {
      return err(password.error);
    }

    const combined = Result.combine(
      props.roleIds.map((id) => RoleId.create(id)),
    );

    if (combined.isErr()) return err(combined.error);

    return ok(
      new Account(
        accountId,
        props.email,
        usernameResult.value,
        password.value,
        accountStatus.value,
        combined.value,
      ),
    );
  }

  static baseEntity(props: BaseAccount): Result<Account, AppError> {
    const defaultStatus = AccountStatus.active();

    return this.create({
      ...props,
      status: defaultStatus.currentStatus(),
      roleIds: props.defaultRoleIds,
    });
  }

  static reconstitute(props: PureAccount): Account {
    const userStatus = AccountStatus.reconstitute(props.status);
    const accountId = AccountId.reconstitute(props.id);
    const password = Password.reconstitute(props.password);
    const username = Username.reconstitute(props.username);
    const roleIds = props.roleIds.map((id) => RoleId.reconstitute(id));

    return new Account(
      accountId,
      props.email,
      username,
      password,
      userStatus,
      roleIds,
    );
  }

  update(props: AccountUpdateInput): Result<Account, AppError> {
    const usernameResult = props.username
      ? Username.create(props.username)
      : ok(this.username);
    if (usernameResult.isErr()) return err(usernameResult.error);

    const statusResult = props.status
      ? AccountStatus.create(props.status)
      : ok(this.status);
    if (statusResult.isErr()) return err(statusResult.error);

    const passwordResult = props.password
      ? Password.create(props.password)
      : ok(this.password);
    if (passwordResult.isErr()) return err(passwordResult.error);

    const roleIdsResult = props.roleIds
      ? Result.combine(props.roleIds.map((id) => RoleId.create(id)))
      : ok(this.roleIds);
    if (roleIdsResult.isErr()) return err(roleIdsResult.error);

    return ok(
      new Account(
        this.id,
        this.email,
        usernameResult.value,
        passwordResult.value,
        statusResult.value,
        roleIdsResult.value,
      ),
    );
  }

  getId(): AccountId {
    return this.id;
  }

  getEmail(): string {
    return this.email;
  }

  getUsername(): Username {
    return this.username;
  }

  getStatus(): AccountStatus {
    return this.status;
  }

  updateStatus(status: AccountStatus): void {
    this.status = status;
  }

  getPassword(): Password {
    return this.password;
  }

  updatePassword(plainPassword: string) {
    const password = Password.create(plainPassword);

    if (password.isErr()) return err(password.error);

    this.password = password.value;
  }

  getRoleIds(): RoleId[] {
    return this.roleIds;
  }
}
