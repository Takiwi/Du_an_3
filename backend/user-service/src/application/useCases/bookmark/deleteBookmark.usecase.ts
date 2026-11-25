import {
  BOOKMARK_REPOSITORY,
  type IBookmarkRepository,
} from '@domain/repositories/IBookmark.repository';
import { AnimeId } from '@domain/value-objects/animeId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import { BookmarkInput } from './bookmark.contract';
import { UserId } from '@domain/value-objects/userId.vo';

@Injectable()
export class DeleteBookmarkUseCase {
  constructor(
    @Inject(BOOKMARK_REPOSITORY)
    private readonly bookmarkRepository: IBookmarkRepository,
  ) {}

  async execute(input: BookmarkInput): Promise<Result<void, AppError>> {
    // 1. check anime id
    const animeId = AnimeId.create(input.animeId);
    if (animeId.isErr()) return err(animeId.error);

    // 2. check userId
    const userId = UserId.create(input.userId);
    if (userId.isErr()) return err(userId.error);

    // 3. check bookmark history
    const bookmark = await this.bookmarkRepository.hasBookmark(
      userId.value,
      animeId.value,
    );

    if (!bookmark) {
      return err(new AppError('BOOKMARK_NOT_FOUND', 'Bookmark not found'));
    }

    // 4.delete bookmark
    await this.bookmarkRepository.deleteBookmark(userId.value, animeId.value);

    return ok();
  }
}
