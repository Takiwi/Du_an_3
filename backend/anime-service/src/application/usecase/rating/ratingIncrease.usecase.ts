import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import {
  ANIME_REPOSITORY,
  type IAnimeRepository,
} from '@domain/repositories/IAnime.repository';
import {
  ANIME_RATING_REPOSITORY,
  type IAnimeRatingRepository,
} from '@domain/repositories/IAnimeRating.repository';
import { AnimeId } from '@domain/value-objects/animeId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

@Injectable()
export class RatingIncreaseUseCase {
  constructor(
    @Inject(ANIME_RATING_REPOSITORY)
    private readonly animeRatingRepository: IAnimeRatingRepository,
    @Inject(ANIME_REPOSITORY)
    private readonly animeRepository: IAnimeRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
  ) {}

  async execute(
    animeId: string,
    userId: string,
    score: number,
  ): Promise<Result<void, AppError>> {
    // 1. check exists
    const isExist = await this.animeRatingRepository.findByAnimeIdAndUserId(
      animeId,
      userId,
    );

    if (isExist !== null) {
      return err(
        new AppError(
          'RATING_TWICE_TIME',
          `User Id (${userId}) rating twice time`,
        ),
      );
    }

    // 2. get anime
    const id = AnimeId.create(animeId);
    if (id.isErr()) return err(id.error);

    const anime = await this.animeRepository.findById(id.value);

    if (!anime) {
      return err(
        new AppError('ANIME_NOT_FOUND', `Anime (${animeId}) is not found`),
      );
    }

    // 3. get count rating
    const count = anime.getRating().getRatingCount();

    // 4. calculate AverageScore and weightedScore
    const newScore = anime.getRating().scoreCalculator(score, count);

    if (newScore.isErr()) return err(newScore.error);

    // 5. update anime rating
    anime.changeRating(newScore.value);

    // 6. save new score in transaction
    await this.unitOfWork.runInTransaction(async () => {
      // 6.1 save new average score and weighted Score on anime
      await this.animeRepository.updateAnime(anime);

      // 6.2 save rating history
      await this.animeRatingRepository.insertAnimeRating(
        animeId,
        userId,
        score,
      );
    });

    return ok();
  }
}
