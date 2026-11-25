import {
  ANIME_SNAPSHOT_REPOSITORY,
  type IAnimeSnapshotRepository,
} from '@domain/repositories/IAnimeSnapshot.repository';
import {
  BOOKMARK_REPOSITORY,
  type IBookmarkRepository,
} from '@domain/repositories/IBookmark.repository';
import { UserId } from '@domain/value-objects/userId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import { CreateBookmarkInput } from './anime.contract';
import { AnimeId } from '@domain/value-objects/animeId.vo';
import {
  type IUserProfileRepository,
  USER_PROFILE_REPOSITORY_TOKEN,
} from '@domain/repositories/IUserProfile.repository';
import {
  ANIME_CLIENT,
  type IAnimeClient,
} from '@application/ports/IAnimeClient.port';
import { AnimeSnapshot } from '@domain/entities/animeSnapshot/animeSnapshot.entity';

@Injectable()
export class CreateBookmarkUsecase {
  constructor(
    @Inject(BOOKMARK_REPOSITORY)
    private readonly bookmarkRepository: IBookmarkRepository,
    @Inject(ANIME_SNAPSHOT_REPOSITORY)
    private readonly animeSnapshotRepository: IAnimeSnapshotRepository,
    @Inject(USER_PROFILE_REPOSITORY_TOKEN)
    private readonly userProfileRepository: IUserProfileRepository,
    @Inject(ANIME_CLIENT) private readonly animeClient: IAnimeClient,
  ) {}

  async execute(input: CreateBookmarkInput): Promise<Result<void, AppError>> {
    // 1. check user id
    const userId = UserId.create(input.userId);
    if (userId.isErr()) return err(userId.error);

    const user = await this.userProfileRepository.findById(userId.value);

    if (!user) {
      return err(
        new AppError('USER_NOT_FOUND', `User (${input.userId}) is not found`),
      );
    }

    // 2. check anime id
    const animeId = AnimeId.create(input.animeId);
    if (animeId.isErr()) return err(animeId.error);

    // 2.1 check bookmark
    const bookmark = await this.bookmarkRepository.hasBookmark(
      userId.value,
      animeId.value,
    );

    if (bookmark) {
      return err(
        new AppError('BOOKMARK_ALREADY_EXISTS', `Bookmark already exists`),
      );
    }

    // 3. check in AnimeSnapshot
    const anime = await this.animeSnapshotRepository.findById(animeId.value);

    if (!anime) {
      // 3.1 call to anime-service
      try {
        const result = await this.animeClient.findByAnimeId(input.animeId);

        // 3.2 update snapshot
        const updateAt = result.updateAt
          ? new Date(Number(result.updateAt.seconds) * 1000)
          : null;

        const animeSnapshot = AnimeSnapshot.reconstitute({
          id: input.animeId,
          title: result.title,
          poster: result.poster ?? null,
          updateAt,
        });

        await this.animeSnapshotRepository.insertAnime(animeSnapshot);
      } catch (error) {
        if (error instanceof AppError) {
          return err(error);
        }
        return err(
          new AppError(
            'ANIME_NOT_FOUND',
            `Anime (${input.animeId}) is not found`,
          ),
        );
      }
    }

    // 4. insert anime id to bookmark
    await this.bookmarkRepository.insertBookmark(userId.value, animeId.value);

    return ok();
  }
}
