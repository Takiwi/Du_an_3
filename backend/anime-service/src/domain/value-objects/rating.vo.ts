import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

export class Rating {
  private totalScore: number = 0;

  private constructor(totalScore: number) {
    this.totalScore = totalScore;
  }

  static create(totalScore: number): Result<Rating, AppError> {
    if (totalScore < 0 || totalScore > 10) {
      return err(
        new AppError(
          'INVALID_SCORE',
          'Total score must be greater than 0 and less than 10',
        ),
      );
    }

    return ok(new Rating(totalScore));
  }

  static reconstitute(totalScore: number) {
    return new Rating(totalScore);
  }

  scoreCalculator(score: number, count: number): Result<Rating, AppError> {
    if (score < 0 || score > 10) {
      return err(
        new AppError('INVALID_SCORE', 'Score must be between 0 and 10'),
      );
    }

    if (count < 0 || !Number.isInteger(count)) {
      return err(
        new AppError('INVALID_COUNT', 'Count must be a non-negative integer'),
      );
    }

    if (count === 0) {
      return ok(new Rating(score));
    }

    const newTotalScore = (this.totalScore * count + score) / (count + 1);
    const roundedScore = Math.round(newTotalScore * 100) / 100;

    return ok(new Rating(roundedScore));
  }

  scoreUpdate(
    oldScore: number,
    newScore: number,
    count: number,
  ): Result<Rating, AppError> {
    if (newScore < 0 || newScore > 10) {
      return err(
        new AppError('INVALID_SCORE', 'Score must be between 0 and 10'),
      );
    }

    if (count <= 0 || !Number.isInteger(count)) {
      return err(
        new AppError('INVALID_COUNT', 'Count must be a positive integer'),
      );
    }

    const newTotalScore =
      (this.totalScore * count - oldScore + newScore) / count;
    const roundedScore = Math.round(newTotalScore * 100) / 100;

    return ok(new Rating(roundedScore));
  }

  deleteScore(oldScore: number, count: number): Rating {
    if (count <= 1) {
      return new Rating(0);
    }

    const newTotalScore = (this.totalScore * count - oldScore) / (count - 1);
    const roundedScore = Math.round(newTotalScore * 100) / 100;

    return new Rating(roundedScore);
  }

  getValue() {
    return this.totalScore;
  }
}
