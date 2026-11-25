import { AppError } from '@packages/pattern';
import { ok, err, Result } from 'neverthrow';
import {
  BaseUserProfile,
  DefaultUserProfile,
  PureUserProfile,
  UpdateUserProfile,
} from './userProfile.contract';
import { UserStatus } from '@domain/value-objects/userStatus.vo';
import { UserId } from '@domain/value-objects/userId.vo';
import { Username } from '@domain/value-objects/username.vo';

export class UserProfile {
  private readonly id: UserId;
  private username: Username;
  private email: string;
  private status: UserStatus;
  private avatar: string | null;

  private constructor(
    id: UserId,
    username: Username,
    email: string,
    status: UserStatus,
    avatar: string | null,
  ) {
    this.id = id;
    this.username = username;
    this.email = email;
    this.status = status;
    this.avatar = avatar;
  }

  static create(props: BaseUserProfile): Result<UserProfile, AppError> {
    const id = props.id ? UserId.create(props.id) : UserId.createId();
    const usernameResult = Username.create(props.username);
    const userStatus = UserStatus.active();

    if (usernameResult.isErr()) {
      return err(usernameResult.error);
    }

    if (id instanceof UserId) {
      return ok(
        new UserProfile(
          id,
          usernameResult.value,
          props.email,
          userStatus,
          props.avatar,
        ),
      );
    }

    if (id.isErr()) return err(id.error);

    return ok(
      new UserProfile(
        id.value,
        usernameResult.value,
        props.email,
        userStatus,
        props.avatar,
      ),
    );
  }

  static defaultProfile(props: DefaultUserProfile): UserProfile {
    const defaultUsername = Username.defaultUsername(props.username);
    const defaultStatus = UserStatus.active();
    const userId = UserId.reconstitute(props.id);

    return new UserProfile(
      userId,
      defaultUsername,
      props.email,
      defaultStatus,
      null,
    );
  }

  static reconstitute(props: PureUserProfile): UserProfile {
    const id = UserId.reconstitute(props.id);
    const username = Username.reconstitute(
      props.username,
      props.lastUsernameChangedAt,
    );
    const userStatus = UserStatus.reconstitute(props.status);

    return new UserProfile(id, username, props.email, userStatus, props.avatar);
  }

  update(props: UpdateUserProfile): Result<UserProfile, AppError> {
    if (props.username) {
      const username = this.username.changeUsername(props.username, new Date());

      if (username.isErr()) return err(username.error);
      this.changeUsername(username.value);
    }

    return ok(this);
  }

  getId(): UserId {
    return this.id;
  }

  getUsername(): Username {
    return this.username;
  }

  changeUsername(username: Username) {
    this.username = username;
  }

  getEmail(): string {
    return this.email;
  }

  getStatus() {
    return this.status;
  }

  updateUsername(newUsername: Username): void {
    this.username = newUsername;
  }

  getAvatar() {
    return this.avatar;
  }
}
