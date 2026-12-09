import {
  BOOKMARK_REPOSITORY,
  type IBookmarkRepository,
} from '@domain/repositories/IBookmark.repository';
import {
  type IUserProfileRepository,
  USER_PROFILE_REPOSITORY,
} from '@domain/repositories/IUserProfile.repository';
import { UserId } from '@domain/value-objects/userId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

@Injectable()
export class BookmarkCountUseCase {
  constructor(
    @Inject(USER_PROFILE_REPOSITORY)
    private readonly userProfileRepository: IUserProfileRepository,
    @Inject(BOOKMARK_REPOSITORY)
    private readonly bookmarkRepository: IBookmarkRepository,
  ) {}

  async execute(userId: string): Promise<Result<number, AppError>> {
    // 1. check userId
    const id = UserId.create(userId);
    if (id.isErr()) return err(id.error);

    const user = await this.userProfileRepository.findById(id.value);

    if (!user) {
      return err(
        new AppError('USER_NOT_FOUND', `User (${userId}) is not found`),
      );
    }

    // 2. bookmark count
    const bookmarks = await this.bookmarkRepository.countBookmarkByUserId(
      id.value,
    );

    return ok(bookmarks);
  }
}
