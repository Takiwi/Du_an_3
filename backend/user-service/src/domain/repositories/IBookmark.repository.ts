import { AnimeSnapshot } from '@domain/entities/animeSnapshot/animeSnapshot.entity';
import { AnimeId } from '@domain/value-objects/animeId.vo';
import { UserId } from '@domain/value-objects/userId.vo';

export const BOOKMARK_REPOSITORY = 'IBookmarkRepository';
export interface GetBookmarks {
  items: AnimeSnapshot[];
  total: number;
}

export interface IBookmarkRepository {
  hasBookmark(userId: UserId, animeId: AnimeId): Promise<boolean>;

  getBookmarks(
    userId: UserId,
    page?: number,
    limit?: number,
  ): Promise<GetBookmarks>;

  insertBookmark(userId: UserId, animeId: AnimeId): Promise<void>;

  deleteBookmark(userId: UserId, animeId: AnimeId): Promise<void>;

  countBookmarkByUserId(userId: UserId): Promise<number>;
}
