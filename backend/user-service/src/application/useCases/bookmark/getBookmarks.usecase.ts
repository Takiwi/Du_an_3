import { AnimeSnapshot } from '@domain/entities/animeSnapshot/animeSnapshot.entity';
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
import { GetListOutput } from '@packages/api-docs';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import { GetBookmarksInput } from './bookmark.contract';

@Injectable()
export class GetBookmarksUseCase {
  constructor(
    @Inject(BOOKMARK_REPOSITORY)
    private readonly bookmarkRepository: IBookmarkRepository,
    @Inject(USER_PROFILE_REPOSITORY)
    private readonly userProfileRepository: IUserProfileRepository,
  ) {}

  async execute(
    input: GetBookmarksInput,
  ): Promise<Result<GetListOutput<AnimeSnapshot>, AppError>> {
    // 1. check userId
    const id = UserId.create(input.userId);
    if (id.isErr()) return err(id.error);

    const user = await this.userProfileRepository.findById(id.value);

    if (!user) {
      return err(
        new AppError('USER_NOT_FOUND', `User (${input.userId}) not found`),
      );
    }

    // 2. create default pagination
    const defaultPage = input.page ?? 1;
    const defaultLimit = input.limit ?? 10;

    // 3. get bookmarks
    const bookmarks = await this.bookmarkRepository.getBookmarks(
      id.value,
      defaultPage,
      defaultLimit,
    );

    return ok({
      items: bookmarks.items,
      pagination: {
        limit: defaultLimit,
        page: defaultPage,
        total: bookmarks.total,
        totalPages: Math.ceil(bookmarks.total / defaultLimit),
      },
    });
  }
}
