import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

export class Rating {
  private averageScore: number = 0;
  private weightedScore: number = 0;

  private constructor(averageScore: number, weightedScore: number) {
    this.averageScore = averageScore;
    this.weightedScore = weightedScore;
  }

  static create(
    averageScore: number = 0,
    weightedScore: number = 0,
  ): Result<Rating, AppError> {
    if (
      averageScore < 0 ||
      averageScore > 10 ||
      weightedScore < 0 ||
      weightedScore > 10
    ) {
      return err(
        new AppError(
          'INVALID_SCORE',
          'Score must be between 0 and 10',
        ),
      );
    }

    return ok(new Rating(averageScore, weightedScore));
  }

  static reconstitute(averageScore: number = 0, weightedScore: number = 0): Rating {
    return new Rating(averageScore, weightedScore);
  }

  static weightedScoreCalculator(
    averageScore: number,
    count: number,
    threshold: number = 7,
    totalAverageScore: number = 0,
  ): number {
    if (count + threshold === 0) return 0;
    const score =
      (count / (count + threshold)) * averageScore +
      (threshold / (count + threshold)) * totalAverageScore;
    return Math.round(score * 1000000) / 1000000;
  }

  weightedScoreCalculator(
    averageScore: number,
    count: number,
    threshold: number = 7,
    totalAverageScore: number = 0,
  ): number {
    return Rating.weightedScoreCalculator(
      averageScore,
      count,
      threshold,
      totalAverageScore,
    );
  }

  scoreCalculator(
    score: number,
    count: number,
    threshold: number = 7,
    totalAverageScore: number = 0,
  ): Result<Rating, AppError> {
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
      const weightedScore = Rating.weightedScoreCalculator(
        score,
        1,
        threshold,
        totalAverageScore,
      );

      return ok(new Rating(score, weightedScore));
    }

    const newAverageScore = (this.averageScore * count + score) / (count + 1);
    const roundedAvg = Math.round(newAverageScore * 1000000) / 1000000;
    const weightedScore = Rating.weightedScoreCalculator(
      roundedAvg,
      count + 1,
      threshold,
      totalAverageScore,
    );

    return ok(new Rating(roundedAvg, weightedScore));
  }

  scoreUpdate(
    oldScore: number,
    newScore: number,
    count: number,
    threshold: number = 7,
    totalAverageScore: number = 0,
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

    const newAverageScore =
      (this.averageScore * count - oldScore + newScore) / count;
    const roundedAvg = Math.round(newAverageScore * 1000000) / 1000000;
    const weightedScore = Rating.weightedScoreCalculator(
      roundedAvg,
      count,
      threshold,
      totalAverageScore,
    );

    return ok(new Rating(roundedAvg, weightedScore));
  }

  deleteScore(
    oldScore: number,
    count: number,
    threshold: number = 7,
    totalAverageScore: number = 0,
  ): Rating {
    if (count <= 1) {
      return new Rating(0, 0);
    }

    const newAverageScore =
      (this.averageScore * count - oldScore) / (count - 1);
    const roundedAvg = Math.round(newAverageScore * 1000000) / 1000000;
    const weightedScore = Rating.weightedScoreCalculator(
      roundedAvg,
      count - 1,
      threshold,
      totalAverageScore,
    );

    return new Rating(roundedAvg, weightedScore);
  }

  getValue(): number {
    return this.averageScore;
  }

  getAverageScore(): number {
    return this.averageScore;
  }

  getWeightedScore(): number {
    return this.weightedScore;
  }
}
