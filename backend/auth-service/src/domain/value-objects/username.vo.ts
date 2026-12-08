import { AppError, ValueObject } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import { RESERVED_USERNAMES } from '../constants/username.blacklist';

export class Username extends ValueObject<{ value: string }> {
  static readonly MINIMUM_LENGTH = 3;
  static readonly MAXIMUM_LENGTH = 30;
  static readonly REGEX = /^[a-zA-Z0-9]+$/;

  private constructor(props: { value: string }) {
    super(props);
  }

  static create(rawUsername: string): Result<Username, AppError> {
    if (!rawUsername) {
      return err(
        new AppError('USERNAME_INVALID_LENGTH', 'The username cannot be empty'),
      );
    }

    const trimmedUsername = rawUsername.trim();

    if (
      trimmedUsername.length < Username.MINIMUM_LENGTH ||
      trimmedUsername.length > Username.MAXIMUM_LENGTH
    ) {
      return err(
        new AppError(
          'USERNAME_INVALID_LENGTH',
          'The username must be between 3 and 30 characters long',
        ),
      );
    }

    if (!Username.REGEX.test(trimmedUsername)) {
      return err(
        new AppError('USERNAME_INVALID_CHARS', 'Invalid username format'),
      );
    }

    if (RESERVED_USERNAMES.has(trimmedUsername.toLowerCase())) {
      return err(
        new AppError('USERNAME_RESERVED', 'Username is not available'),
      );
    }

    return ok(new Username({ value: trimmedUsername }));
  }

  static reconstitute(rawUsername: string): Username {
    return new Username({ value: rawUsername });
  }

  toString(): string {
    return this.props.value;
  }
}
