import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import {
  ANIME_RATING_REPOSITORY,
  type IAnimeRatingRepository,
} from '@domain/repositories/IAnimeRating.repository';
import { Rating } from '@domain/value-objects/rating.vo';
import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class CalculatorTotalAverage implements OnModuleInit {
  private threshold!: number;
  private isRunning = false;
  private readonly logger = new Logger(CalculatorTotalAverage.name);

  constructor(
    @Inject(ANIME_RATING_REPOSITORY)
    private readonly animeRatingRepository: IAnimeRatingRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
    private readonly configService: ConfigService,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async calculator() {
    if (this.isRunning) return;

    this.isRunning = true;
    this.logger.log('Starting daily anime ranking recalculation...');

    try {
      const [animeStats, totalAverageScore] = await Promise.all([
        this.animeRatingRepository.getAnimeRatingStats(),
        this.animeRatingRepository.calculatorTotalAverage(),
      ]);

      for (const stat of animeStats) {
        const weightedScore = Rating.weightedScoreCalculator(
          stat.averageScore,
          stat.count,
          this.threshold,
          totalAverageScore,
        );

        await this.animeRatingRepository.updateWeightedScoreByAnimeId(
          stat.animeId,
          weightedScore,
        );
      }

      this.logger.log(
        `Recalculated weighted scores for ${animeStats.length} anime successfully.`,
      );
    } catch (error) {
      this.logger.error('Error during ranking calculation', error);
    } finally {
      this.isRunning = false;
    }
  }

  onModuleInit() {
    this.threshold =
      this.configService.get<number>('rating.rankingThreshold') ?? 7;
  }
}
