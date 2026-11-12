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
import { StreamEventController } from '@presentation/controllers/streamEvent.controller';
import { CreateAnimeUseCase } from '@application/usecase/anime/createAnime.usecase';
import { ANIME_REPOSITORY } from '@domain/repositories/IAnime.repository';
import { AnimeRepository } from '@infrastructure/repositories/anime.repository';
import { TRANSACTION_ROLLBACK_ERROR } from '@application/ports/IUnitOfWork.port';
import { PrismaUnitOfWork } from '@infrastructure/services/prismaUnitOfWork.service';
import { AnimeSearch } from '@infrastructure/services/animeSearch.service';
import { ANIME_SEARCH_EVENT } from '@application/ports/IAnimeSearch.port';
import { PrismaTransaction } from '@infrastructure/services/prisma-transaction-context.service';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { PrismaExceptionFilter } from '@presentation/filters/prismaException.filter';
import { AppLoggerModule } from '@packages/logging';
import redisConfig from './config/redis.config';
import { RedisCache } from '@infrastructure/services/redisCache.service';
import { UpdateAnimeUseCase } from '@application/usecase/anime/updateAnime.usecase';
import { DeleteAnimeUseCase } from '@application/usecase/anime/deleteAnime.usecase';
import { ANIME_EVENT_TOKEN } from '@application/ports/IAnimeEvent.port';
import { CATEGORY_REPOSITORY_TOKEN } from '@domain/repositories/ICategory.repository';
import { CategoryRepository } from '@infrastructure/repositories/category.repository';
import { FRANCHISE_REPOSITORY } from '@domain/repositories/IFranchise.repository';
import { FranchiseRepository } from '@infrastructure/repositories/franchise.repository';
import { CreateFranchiseUseCase } from '@application/usecase/franchise/createFranchise.usecase';
import { RabbitMqModule } from '@packages/messaging';
import { CqrsModule } from '@nestjs/cqrs';
import { UpdateFranchiseUseCase } from '@application/usecase/franchise/updateFranchise.usecase';
import { CreateAnimeWithFranchiseUseCase } from '@application/usecase/anime/createAnimeWithFranchise.usecase';
import { AnimeEventService } from '@infrastructure/messaging/animeEvent.service';
import { CreateEpisodeUseCase } from '@application/usecase/episode/createEpisode.use.case';
import { UpdateEpisodeUseCase } from '@application/usecase/episode/updateEpisode.usecase';
import { EPISODE_REPOSITORY } from '@domain/repositories/IEpisode.repository';
import { EpisodeRepository } from '@infrastructure/repositories/episode.repository';
import { DeleteEpisodeUseCase } from '@application/usecase/episode/deleteEpisode.usecase';
import { DeleteFranchiseUseCase } from '@application/usecase/franchise/deleteFranchise.usecase';
import {
  GRpcModule,
  PROTO_PACKAGES,
  PROTO_PATHS,
  GRPC_URL,
} from '@packages/grpc';
import { RedisModule } from '@packages/redis';
import { UpdateEpisodeStatusUseCase } from '@application/usecase/episode/updateEpisodeStatus.usecase';
import { ScheduleModule } from '@nestjs/schedule';
import { OutboxEventRepository } from '@infrastructure/repositories/outboxEvent.repository';
import { OUTBOX_PATTERN_TOKEN } from '@domain/repositories/IOutbox.repository';
import { OutboxPublisher } from '@infrastructure/schedulers/outbox-relay.scheduler';
import { GetEpisodeUseCase } from '@application/usecase/episode/getEpisode.usecase';
import { GetFranchiseUseCase } from '@application/usecase/franchise/getFranchise.usecase';
import { AnimeDetailsUseCase } from '@application/usecase/anime/animeDetails.usecase';
import { FormatResponse } from '@presentation/interceptors/formatResponse.interceptor';
import { EVENT_FACTORY_TOKEN } from '@application/ports/IEventFactory.port';
import { EpisodeEvent } from '@infrastructure/mappers/episodeEvent.mapper';
import { MediaEventController } from '@presentation/controllers/mediaEvent.controller';

@Module({
  imports: [
    ClsModule,
    AppLoggerModule.forRoot('ANIME_SERVICE_LOGGER'),
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, prismaDatabaseConfig, rabbitmqConfig, redisConfig],
    }),
    RedisModule.register(),
    ScheduleModule.forRoot(),
    RabbitMqModule.register({ name: 'ANIME_SERVICE_RABBITMQ' }),
    CqrsModule.forRoot(),
    GRpcModule.register(
      'MEDIA_SERVICE_GRPC',
      PROTO_PACKAGES.MEDIA,
      PROTO_PATHS.MEDIA,
      GRPC_URL.MEDIA,
    ),
    GRpcModule.register(
      'STREAM_SERVICE_GRPC',
      PROTO_PACKAGES.STREAM,
      PROTO_PATHS.STREAM,
      GRPC_URL.STREAM,
    ),
  ],
  controllers: [
    AnimeController,
    EpisodeController,
    FranchiseController,
    StreamEventController,
    MediaEventController,
  ],
  providers: [
    { provide: EVENT_FACTORY_TOKEN, useClass: EpisodeEvent },
    { provide: APP_INTERCEPTOR, useClass: FormatResponse },
    { provide: OUTBOX_PATTERN_TOKEN, useClass: OutboxEventRepository },
    { provide: EPISODE_REPOSITORY, useClass: EpisodeRepository },
    { provide: FRANCHISE_REPOSITORY, useClass: FranchiseRepository },
    { provide: APP_FILTER, useClass: PrismaExceptionFilter },
    { provide: ANIME_REPOSITORY, useClass: AnimeRepository },
    { provide: TRANSACTION_ROLLBACK_ERROR, useClass: PrismaUnitOfWork },
    { provide: ANIME_SEARCH_EVENT, useClass: AnimeSearch },
    { provide: ANIME_EVENT_TOKEN, useClass: AnimeEventService },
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
    GetFranchiseUseCase,
    OutboxPublisher,
    AnimeDetailsUseCase,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
