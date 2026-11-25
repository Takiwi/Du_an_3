import { AccountStatus } from '../../value-objects/accountStatus.vo';
import { AccountId } from '../../value-objects/accountId.vo';
import { Password } from '../../value-objects/password.vo';
import { Username } from '../../value-objects/username.vo';
import { AppError } from '@packages/pattern';
import { ok, err, Result } from 'neverthrow';
import { BaseAccount, PureAccount, FullAccount } from './account.contract';
import { ROLE } from '../authorization/role.contract';
import { Role } from '../authorization/role.entity';

export class Account {
  private readonly id: AccountId;
  private email: string;
  private username: Username;
  private password: Password;
  private status: AccountStatus;
  private roles: ROLE[];

  private constructor(
    id: AccountId,
    email: string,
    username: Username,
    password: Password,
    status: AccountStatus,
    role: ROLE[],
  ) {
    this.id = id;
    this.email = email;
    this.username = username;
    this.password = password;
    this.status = status;
    this.roles = role;
  }

  static create(props: FullAccount): Result<Account, AppError> {
    const accountId = props.id
      ? AccountId.reconstitute(props.id)
      : AccountId.createId();

    const usernameResult = Username.create(props.username);
    if (usernameResult.isErr()) {
      return err(usernameResult.error);
    }

    const password = Password.create(props.password);

    if (password.isErr()) {
      return err(password.error);
    }

    const combined = Result.combine(
      props.roles.map((role) =>
        Role.create({ name: role, max_members: null, permission: [] }),
      ),
    );

    if (combined.isErr()) return err(combined.error);

    const rolesName = combined.value.map((role) => role.getRoleName());

    return ok(
      new Account(
        accountId,
        props.email,
        usernameResult.value,
        password.value,
        props.status,
        rolesName as ROLE[],
      ),
    );
  }

  static baseEntity(props: BaseAccount): Result<Account, AppError> {
    const defaultStatus = AccountStatus.active();
    const defaultRole = ['USER'];

    return this.create({ ...props, status: defaultStatus, roles: defaultRole });
  }

  static reconstitute(props: PureAccount): Account {
    const userStatus = AccountStatus.reconstitute(props.status);
    const accountId = AccountId.reconstitute(props.id);
    const password = Password.reconstitute(props.password);
    const username = Username.reconstitute(props.username);

    return new Account(
      accountId,
      props.email,
      username,
      password,
      userStatus,
      props.roles as ROLE[],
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

  getRole(): ROLE[] {
    return this.roles;
  }
}
