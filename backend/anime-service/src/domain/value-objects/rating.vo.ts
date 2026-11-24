import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

export class Rating {
  private averageScore: number = 0;
  private ratingCount: number = 0;

  private constructor(averageScore: number, ratingCount: number) {
    this.averageScore = averageScore;
    this.ratingCount = ratingCount;
  }

  static create(
    averageScore: number,
    ratingCount: number,
  ): Result<Rating, AppError> {
    if (averageScore < 0 || averageScore > 10) {
      return err(
        new AppError('INVALID_SCORE', 'Score must be greater than to 0'),
      );
    }

    if (ratingCount < 0) {
      return err(
        new AppError('INVALID_COUNT', 'Count must be greater than to 0'),
      );
    }

    return ok(new Rating(averageScore, ratingCount));
  }

  static ratingDefault() {
    return new Rating(0, 0);
  }

  static reconstitute(averageScore: number, ratingCount: number): Rating {
    return new Rating(averageScore, ratingCount);
  }

  scoreCalculator(score: number, count: number): Result<Rating, AppError> {
    if (!Number.isInteger(score) || !Number.isInteger(count)) {
      return err(
        new AppError('INVALID_INTEGER', 'Score or count must be a integer'),
      );
    }

    if (score < 0 || score > 10) {
      return err(
        new AppError('INVALID_SCORE', 'Score must be between 0 and 10'),
      );
    }

    const newAverageScore = (this.averageScore * count + score) / (count + 1);

    return Rating.create(newAverageScore, count + 1);
  }

  updateScore(oldScore: number, newScore: number, count: number) {
    if (!Number.isInteger(newScore) || !Number.isInteger(count)) {
      return err(
        new AppError('INVALID_INTEGER', 'Score or count must be a integer'),
      );
    }

    if (newScore < 0 || newScore > 10) {
      return err(
        new AppError('INVALID_SCORE', 'Score must be between 0 and 10'),
      );
    }

    const newAverageScore =
      (this.averageScore * count - oldScore + newScore) / count;

    return Rating.create(newAverageScore, count);
  }

  deleteScore(oldScore: number, count: number) {
    if (!Number.isInteger(oldScore) || !Number.isInteger(count)) {
      return err(
        new AppError('INVALID_INTEGER', 'Score or count must be a integer'),
      );
    }

    if (oldScore < 0 || oldScore > 10) {
      return err(
        new AppError('INVALID_SCORE', 'Score must be between 0 and 10'),
      );
    }

    if (count === 1) {
      return ok(new Rating(0, 0));
    }

    const newCount = count - 1;
    const newAverageScore = (this.averageScore * count - oldScore) / newCount;

    return Rating.create(newAverageScore, newCount);
  }

  static weightedScoreCalculator(
    averageScore: number,
    count: number,
    threshold: number,
    totalAverageScore: number,
  ): number {
    if (count === 0) return 0;
    return (
      (count / (count + threshold)) * averageScore +
      (threshold / (threshold + count)) * totalAverageScore
    );
  }

  getAverageScore(): number {
    return this.averageScore;
  }

  getRatingCount() {
    return this.ratingCount;
  }
}
