import { AnimeId } from '@domain/value-objects/animeId.vo';
import { UserId } from '@domain/value-objects/userId.vo';

export const BOOKMARK_REPOSITORY = 'IBookmarkRepository';

export interface IBookmarkRepository {
  hasBookmark(userId: UserId, animeId: AnimeId): Promise<boolean>;

  insertBookmark(userId: UserId, animeId: AnimeId): Promise<void>;
}
