import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import prismaDatabaseConfig from './config/prismaDatabase.config';
import { ClsModule, RequestIdMiddleware } from '@packages/request-context';
import { PrismaService } from '@infrastructure/database/prisma.service';
import appConfig from './config/app.config';
import rabbitmqConfig from './config/rabbitmq.config';
import { AnimeController } from '@presentation/controllers/anime.controller';
import { EpisodeController } from '@presentation/controllers/episode.controller';
import { FranchiseController } from '@presentation/controllers/franchise.controller';
import { CategoryController } from '@presentation/controllers/category.controller';
import { StreamEventController } from '@presentation/controllers/streamEvent.controller';
import { RatingController } from '@presentation/controllers/rating.controller';
import { CreateAnimeUseCase } from '@application/usecase/anime/createAnime.usecase';
import { ANIME_REPOSITORY } from '@domain/repositories/IAnime.repository';
import { AnimeRepository } from '@infrastructure/repositories/anime.repository';
import { ANIME_RATING_REPOSITORY } from '@domain/repositories/IAnimeRating.repository';
import { AnimeRatingRepository } from '@infrastructure/repositories/animeRating.repository';
import { RatingIncreaseUseCase } from '@application/usecase/rating/ratingIncrease.usecase';
import { UpdateRatingUseCase } from '@application/usecase/rating/updateRating.usecase';
import { DeleteRatingUseCase } from '@application/usecase/rating/deleteRating.usecase';
import { TRANSACTION_ROLLBACK_ERROR } from '@application/ports/IUnitOfWork.port';
import { PrismaUnitOfWork } from '@infrastructure/services/prismaUnitOfWork.service';
import { PrismaTransaction } from '@infrastructure/services/prisma-transaction-context.service';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { PrismaExceptionFilter } from '@presentation/filters/prismaException.filter';
import { AppLoggerModule } from '@packages/logging';
import redisConfig from './config/redis.config';
import { RedisCache } from '@infrastructure/services/redisCache.service';
import { UpdateAnimeUseCase } from '@application/usecase/anime/updateAnime.usecase';
import { DeleteAnimeUseCase } from '@application/usecase/anime/deleteAnime.usecase';
import { CATEGORY_REPOSITORY_TOKEN } from '@domain/repositories/ICategory.repository';
import { CategoryRepository } from '@infrastructure/repositories/category.repository';
import { FRANCHISE_REPOSITORY } from '@domain/repositories/IFranchise.repository';
import { FranchiseRepository } from '@infrastructure/repositories/franchise.repository';
import { CreateFranchiseUseCase } from '@application/usecase/franchise/createFranchise.usecase';
import { ANIME_RETRY_TOPOLOGIES, RabbitMqModule } from '@packages/messaging';
import { CqrsModule } from '@nestjs/cqrs';
import { UpdateFranchiseUseCase } from '@application/usecase/franchise/updateFranchise.usecase';
import { CreateAnimeWithFranchiseUseCase } from '@application/usecase/anime/createAnimeWithFranchise.usecase';
import { CreateEpisodeUseCase } from '@application/usecase/episode/createEpisode.use.case';
import { UpdateEpisodeUseCase } from '@application/usecase/episode/updateEpisode.usecase';
import { EPISODE_REPOSITORY } from '@domain/repositories/IEpisode.repository';
import { EpisodeRepository } from '@infrastructure/repositories/episode.repository';
import { DeleteEpisodeUseCase } from '@application/usecase/episode/deleteEpisode.usecase';
import { DeleteFranchiseUseCase } from '@application/usecase/franchise/deleteFranchise.usecase';
import { RedisModule } from '@packages/redis';
import { UpdateEpisodeStatusUseCase } from '@application/usecase/episode/updateEpisodeStatus.usecase';
import { ScheduleModule } from '@nestjs/schedule';
import { OutboxEventRepository } from '@infrastructure/repositories/outboxEvent.repository';
import { OUTBOX_PATTERN_TOKEN } from '@domain/repositories/IOutbox.repository';
import { OutboxPublisher } from '@infrastructure/schedulers/outbox-relay.scheduler';
import { GetEpisodeUseCase } from '@application/usecase/episode/getEpisode.usecase';
import { GetEpisodeListUseCase } from '@application/usecase/episode/getEpisodeList.usecase';
import { GetCategoriesUseCase } from '@application/usecase/category/getCategories.usecase';
import { CreateCategoryUsecase } from '@application/usecase/category/createCategory.usecase';
import { UpdateCategoryUsecase } from '@application/usecase/category/updateCategory.dto';
import { DeleteCategoryUsecase } from '@application/usecase/category/deleteCategory.usecase';
import { GetFranchiseUseCase } from '@application/usecase/franchise/getFranchise.usecase';
import { AnimeDetailsUseCase } from '@application/usecase/anime/animeDetails.usecase';
import { GetAnimeListUseCase } from '@application/usecase/anime/getAnimeList.usecase';
import { FormatResponse } from '@presentation/interceptors/formatResponse.interceptor';
import { EpisodeEvent } from '@infrastructure/mappers/episodeEvent.mapper';
import { MediaEventController } from '@presentation/controllers/mediaEvent.controller';
import { AnimeEvent } from '@infrastructure/mappers/animeEvent.mapper';
import { ANIME_EVENT_FACTORY } from '@application/ports/IAnimeEventFactory.port';
import { EPISODE_EVENT_FACTORY } from '@application/ports/IEpisodeEventFactory.port';
import { ANIME_PUBLISH_EVENT } from '@application/ports/IAnimePublisherEvent.port';
import { RabbitMQMessaging } from '@infrastructure/messaging/rabbitmq.messaging';
import { HandleUploadPoster } from '@application/usecase/anime/handleUploadedPoster.usecase';
import { CalculatorTotalAverage } from '@infrastructure/schedulers/ranking.scheduler';
import rantingConfig from './config/ranting.config';
import { UserGRpcController } from '@presentation/controllers/userGRpc.controller';
import { HealthCheckController } from '@presentation/controllers/healthCheck.controller';
import { GetFranchiseListUseCase } from '@application/usecase/franchise/getFranchiseList.usecase';
import { AnimeConfirmUseCase } from '@application/usecase/anime/animeConfirm.usecase';
import { EpisodeConfirmUseCase } from '@application/usecase/episode/episodeConfirm.usecase';
import { GRpcExceptionFilter } from '@presentation/filters/gRpcException.filter';
import { RatingStatisticsUseCase } from '@application/usecase/rating/ratingStatistics.usecase';

@Module({
  imports: [
    ClsModule,
    AppLoggerModule.forRoot('ANIME_SERVICE_LOGGER'),
    ConfigModule.forRoot({
      isGlobal: true,
      load: [
        appConfig,
        prismaDatabaseConfig,
        rabbitmqConfig,
        redisConfig,
        rantingConfig,
      ],
    }),
    RedisModule.register(),
    ScheduleModule.forRoot(),
    CqrsModule.forRoot(),
    RabbitMqModule.registerPublisher(),
    RabbitMqModule.registerRetryTopology(ANIME_RETRY_TOPOLOGIES),
  ],
  controllers: [
    AnimeController,
    EpisodeController,
    FranchiseController,
    CategoryController,
    RatingController,
    StreamEventController,
    MediaEventController,
    UserGRpcController,
    HealthCheckController,
  ],
  providers: [
    { provide: ANIME_PUBLISH_EVENT, useClass: RabbitMQMessaging },
    { provide: ANIME_EVENT_FACTORY, useClass: AnimeEvent },
    { provide: EPISODE_EVENT_FACTORY, useClass: EpisodeEvent },
    { provide: APP_INTERCEPTOR, useClass: FormatResponse },
    { provide: OUTBOX_PATTERN_TOKEN, useClass: OutboxEventRepository },
    { provide: EPISODE_REPOSITORY, useClass: EpisodeRepository },
    { provide: FRANCHISE_REPOSITORY, useClass: FranchiseRepository },
    { provide: APP_FILTER, useClass: PrismaExceptionFilter },
    { provide: ANIME_REPOSITORY, useClass: AnimeRepository },
    { provide: ANIME_RATING_REPOSITORY, useClass: AnimeRatingRepository },
    { provide: TRANSACTION_ROLLBACK_ERROR, useClass: PrismaUnitOfWork },
    { provide: CATEGORY_REPOSITORY_TOKEN, useClass: CategoryRepository },
    RedisCache,
    PrismaService,
    PrismaTransaction,
    CreateAnimeUseCase,
    UpdateAnimeUseCase,
    DeleteAnimeUseCase,
    CreateAnimeWithFranchiseUseCase,
    CreateFranchiseUseCase,
    UpdateFranchiseUseCase,
    DeleteFranchiseUseCase,
    CreateEpisodeUseCase,
    UpdateEpisodeUseCase,
    DeleteEpisodeUseCase,
    UpdateEpisodeStatusUseCase,
    GetEpisodeUseCase,
    GetEpisodeListUseCase,
    GetCategoriesUseCase,
    CreateCategoryUsecase,
    UpdateCategoryUsecase,
    DeleteCategoryUsecase,
    GetFranchiseUseCase,
    GetFranchiseListUseCase,
    OutboxPublisher,
    AnimeDetailsUseCase,
    GetAnimeListUseCase,
    HandleUploadPoster,
    RatingIncreaseUseCase,
    UpdateRatingUseCase,
    DeleteRatingUseCase,
    CalculatorTotalAverage,
    AnimeConfirmUseCase,
    EpisodeConfirmUseCase,
    GRpcExceptionFilter,
    RatingStatisticsUseCase,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
