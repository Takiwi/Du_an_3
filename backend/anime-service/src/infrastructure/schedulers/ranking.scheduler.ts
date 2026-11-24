import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import {
  ANIME_REPOSITORY,
  type IAnimeRepository,
} from '@domain/repositories/IAnime.repository';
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
    @Inject(ANIME_REPOSITORY)
    private readonly animeRepository: IAnimeRepository,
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
        this.animeRepository.getAnimeRatingStats(),
        this.animeRepository.calculatorTotalAverage(),
      ]);

      for (const stat of animeStats) {
        const weightedRating = Rating.weightedScoreCalculator(
          stat.averageRating,
          stat.ratingCount,
          this.threshold,
          totalAverageScore,
        );

        await this.animeRepository.updateWeightedRatingById(
          stat.id,
          weightedRating,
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
