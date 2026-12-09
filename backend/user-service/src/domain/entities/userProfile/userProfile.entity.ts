import { AppError } from '@packages/pattern';
import { ok, err, Result } from 'neverthrow';
import {
  BaseUserProfile,
  DefaultUserProfile,
  PureUserProfile,
  UpdateUserProfile,
} from './userProfile.contract';
import { UserId } from '@domain/value-objects/userId.vo';
import { Username } from '@domain/value-objects/username.vo';
import { Bio } from '@domain/value-objects/bio.vo';

export class UserProfile {
  private readonly id: UserId;
  private username: Username;
  private email: string;
  private avatar: string | null;
  private bio: Bio | null;
  private createdAt: Date;

  private constructor(
    id: UserId,
    username: Username,
    email: string,
    avatar: string | null,
    bio: Bio | null,
    createdAt: Date,
  ) {
    this.id = id;
    this.username = username;
    this.email = email;
    this.avatar = avatar;
    this.bio = bio;
    this.createdAt = createdAt;
  }

  static create(props: BaseUserProfile): Result<UserProfile, AppError> {
    const id = props.id ? UserId.create(props.id) : UserId.createId();
    const usernameResult = Username.create(props.username);

    if (usernameResult.isErr()) {
      return err(usernameResult.error);
    }

    let bio: Bio | null = null;
    if (props.bio) {
      const bioResult = Bio.create(props.bio);
      if (bioResult.isErr()) {
        return err(bioResult.error);
      }

      bio = bioResult.value;
    }

    if (props.createdAt.getTime() >= Date.now()) {
      return err(new AppError('INVALID_CREATED_AT', `Created at must be low`));
    }

    if (id instanceof UserId) {
      return ok(
        new UserProfile(
          id,
          usernameResult.value,
          props.email,
          props.avatar,
          bio,
          props.createdAt,
        ),
      );
    }

    if (id.isErr()) return err(id.error);

    return ok(
      new UserProfile(
        id.value,
        usernameResult.value,
        props.email,
        props.avatar,
        bio,
        props.createdAt,
      ),
    );
  }

  static defaultProfile(props: DefaultUserProfile): UserProfile {
    const defaultUsername = Username.defaultUsername(props.username);
    const userId = UserId.reconstitute(props.id);
    const createdAt = new Date();

    return new UserProfile(
      userId,
      defaultUsername,
      props.email,
      null,
      null,
      createdAt,
    );
  }

  static reconstitute(props: PureUserProfile): UserProfile {
    const id = UserId.reconstitute(props.id);
    const username = Username.reconstitute(
      props.username,
      props.lastUsernameChangedAt,
    );
    const bio = props.bio ? Bio.reconstitute(props.bio) : null;

    return new UserProfile(
      id,
      username,
      props.email,
      props.avatar,
      bio,
      props.createdAt,
    );
  }

  update(props: UpdateUserProfile): Result<UserProfile, AppError> {
    if (props.username) {
      const username = this.username.changeUsername(props.username, new Date());
      if (username.isErr()) return err(username.error);
      this.changeUsername(username.value);
    }

    if (props.avatar !== undefined) {
      this.avatar = props.avatar;
    }

    if (props.bio !== undefined) {
      if (props.bio === null || props.bio.trim() === '') {
        this.bio = null;
      } else {
        const bioResult = Bio.create(props.bio);
        if (bioResult.isErr()) return err(bioResult.error);
        this.bio = bioResult.value;
      }
    }

    if (props.createdAt) {
      if (props.createdAt.getTime() >= Date.now()) {
        return err(
          new AppError('INVALID_CREATED_AT', `Created at must be low`),
        );
      }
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

  updateUsername(newUsername: Username): void {
    this.username = newUsername;
  }

  getAvatar() {
    return this.avatar;
  }

  getBio() {
    return this.bio;
  }

  getCreatedAt() {
    return this.createdAt;
  }
}
