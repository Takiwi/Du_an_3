import {
  ANIME_RATING_REPOSITORY,
  type IAnimeRatingRepository,
} from '@domain/repositories/IAnimeRating.repository';
import { UserId } from '@domain/value-objects/userId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

@Injectable()
export class RatingStatisticsUseCase {
  constructor(
    @Inject(ANIME_RATING_REPOSITORY)
    private readonly animeRatingRepository: IAnimeRatingRepository,
  ) {}

  async execute(userId: string): Promise<Result<number, AppError>> {
    // 1. check user id
    const id = UserId.create(userId);
    if (id.isErr()) return err(id.error);

    const animeRatings = await this.animeRatingRepository.findManyByUserId(
      id.value,
    );

    if (animeRatings.length === 0) {
      return ok(0);
    }

    // 2. average calculator
    let sum = 0;
    for (const item of animeRatings) {
      sum += item.score;
    }

    return ok(Number((sum / animeRatings.length).toFixed(1)));
  }
}
