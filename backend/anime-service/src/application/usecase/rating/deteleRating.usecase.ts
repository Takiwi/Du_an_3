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
import { ConfigService } from '@nestjs/config';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

@Injectable()
export class DeleteRatingUseCase {
  private readonly threshold: number;

  constructor(
    @Inject(ANIME_RATING_REPOSITORY)
    private readonly animeRatingRepository: IAnimeRatingRepository,
    @Inject(ANIME_REPOSITORY)
    private readonly animeRepository: IAnimeRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
    private readonly configService: ConfigService,
  ) {
    this.threshold =
      this.configService.get<number>('rating.rankingThreshold') ?? 7;
  }

  async execute(
    animeId: string,
    userId: string,
  ): Promise<Result<void, AppError>> {
    // 1. check rating
    const rating = await this.animeRatingRepository.findByAnimeIdAndUserId(
      animeId,
      userId,
    );

    if (rating === null) {
      return err(
        new AppError(
          'ANIME_RATING_NOT_FOUND',
          `Anime rating (anime: ${animeId} - user: ${userId}) is not found`,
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

    // 3. get count rating and total average
    const [count, totalAverageScore] = await Promise.all([
      this.animeRatingRepository.countRating(anime.getId().toString()),
      this.animeRatingRepository.calculatorTotalAverage(),
    ]);

    // 4. calculate score after deletion
    const newScore = anime
      .getRating()
      .deleteScore(rating, count, this.threshold, totalAverageScore);

    // 5. check business rule and update anime
    const newAnime = anime.update({ rating: newScore.getAverageScore() });

    if (newAnime.isErr()) return err(newAnime.error);

    const weightedScore = newScore.getWeightedScore();

    // 6. delete rating in transaction
    await this.unitOfWork.runInTransaction(async () => {
      // 6.1 delete history
      await this.animeRatingRepository.deleteAnimeRating(animeId, userId);

      // 6.2 update rating score
      await this.animeRepository.updateAnime(newAnime.value);

      // 6.3 update weightedScore across remaining ratings for this anime
      await this.animeRatingRepository.updateWeightedScoreByAnimeId(
        animeId,
        weightedScore,
      );
    });

    return ok();
  }
}
