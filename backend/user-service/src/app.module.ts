import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { AppLoggerModule } from '@packages/logging';
import { USER_PROFILE_REPOSITORY } from './domain/repositories/IUserProfile.repository';
import { UserProfileRepository } from './infrastructure/repositories/userProfile.repository';
import { UserController } from './presentation/controllers/user.controller';
import { CommentController } from './presentation/controllers/comment.controller';
import { PrismaService } from './infrastructure/database/prisma.service';
import appConfig from './config/app.config';
import prismaDatabaseConfig from './config/prismaDatabase.config';
import redisDatabaseConfig from './config/redisDatabase.config';
import { CreateCommentUseCase } from '@application/useCases/comment/createComment.usecase';
import { UpdateCommentUseCase } from '@application/useCases/comment/updateComment.usecase';
import { DeleteCommentUseCase } from '@application/useCases/comment/deleteComment.usecase';
import { GetRootCommentUseCase } from '@application/useCases/comment/getRootComment.usecase';
import { GetReplyCommentUseCase } from '@application/useCases/comment/getReplyComment.usecase';
import { COMMENT_REPOSITORY } from './domain/repositories/IComment.repository';
import { CommentRepository } from './infrastructure/repositories/comment.repository';
import jwksConfig from './config/jwks.config';
import jwtConfig from './config/jwt.config';
import { PrismaExceptionFilter } from './presentation/filters/prismaException.filter';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core/constants';
import { ClsModule, RequestIdMiddleware } from '@packages/request-context';
import { AccountEventController } from '@presentation/controllers/accountEvent.controller';
import { PrismaUnitOfWork } from '@infrastructure/services/prismaUnitOfWork.service';
import { PrismaTransaction } from '@infrastructure/services/prisma-transaction-context.service';
import { TRANSACTION_ROLLBACK_ERROR } from '@application/ports/IUnitOfWork.port';
import { RabbitMqModule, USER_RETRY_TOPOLOGIES } from '@packages/messaging';
import rabbitConfig from './config/rabbit.config';
import { RedisModule } from '@packages/redis';
import {
  GRpcModule,
  PROTO_PACKAGES,
  PROTO_PATHS,
  GRPC_URL,
} from '@packages/grpc';
import { FormatResponse } from '@presentation/interceptors/formatResponse.interceptor';
import { BookmarkController } from './presentation/controllers/bookmark.controller';
import { CreateBookmarkUsecase } from './application/useCases/bookmark/createBookmark.usecase';
import { DeleteBookmarkUseCase } from './application/useCases/bookmark/deleteBookmark.usecase';
import { GetBookmarksUseCase } from './application/useCases/bookmark/getBookmarks.usecase';
import { BOOKMARK_REPOSITORY } from './domain/repositories/IBookmark.repository';
import { BookmarkRepository } from './infrastructure/repositories/bookmark.repository';
import { ANIME_SNAPSHOT_REPOSITORY } from './domain/repositories/IAnimeSnapshot.repository';
import { AnimeSnapshotRepository } from './infrastructure/repositories/animeSnapshot.repository';
import { ANIME_CLIENT } from './application/ports/IAnimeClient.port';
import { AnimeClient } from './infrastructure/services/animeClient.service';
import { WatchHistoryController } from '@presentation/controllers/watchHistory.controller';
import { WATCH_HISTORY_REPOSITORY } from '@domain/repositories/IWatchHistory.repository';
import { WatchHistoryRepository } from '@infrastructure/repositories/watchHistory.repository';
import { EPISODE_SNAPSHOT_REPOSITORY } from '@domain/repositories/IEpisodeSnapshot.repository';
import { EpisodeSnapshotRepository } from '@infrastructure/repositories/EpisodeSnapshot.repository';
import { WatchProgressCache } from '@application/useCases/watchHistory/watchProgressCache.usecase';
import { DeleteHistoryUseCase } from '@application/useCases/watchHistory/deleteHistory.usecase';
import { HandleWatchHistory } from '@application/useCases/watchHistory/handleWatchHistory.usecase';
import { CACHE_DATA } from '@application/ports/ICacheData.port';
import { CacheService } from '@infrastructure/services/cache.service';
import { PAYLOAD_MAPPER } from '@application/ports/IPayloadMapper.port';
import { PayloadMapper } from '@infrastructure/mappers/payload.mapper';
import { WatchHistoryScheduler } from '@infrastructure/schedulers/watchHistory.scheduler';
import { DeleteAllHistoryUseCase } from '@application/useCases/watchHistory/deleteAllHistory.usecase';
import { USER_CLIENT } from '@application/ports/IUserClient.port';
import { UserClient } from '@infrastructure/services/userClient.service';
import { GetWatchHistoryUseCase } from '@application/useCases/watchHistory/getWatchHistory.usecase';
import { EpisodeEventController } from '@presentation/controllers/episodeEvent.controller';
import { DeleteProfileUseCase } from '@application/useCases/profile/deleteProfile.usecase';
import { GetProfileUseCase } from '@application/useCases/profile/getProfile.usecase';
import { UpdateProfileUseCase } from '@application/useCases/profile/updateProfile.usecase';
import { CreateProfileUseCase } from '@application/useCases/profile/createProfile.usecase';
import { EpisodeEventDeleteUseCase } from '@application/useCases/episodeSnapshot/episodeDeleteEvent.usecase';
import { AnimeDeleteEventUseCase } from '@application/useCases/animeSnapshot/animeDeleteEvent.usecase';
import { AnimeUpdateEventUseCase } from '@application/useCases/animeSnapshot/animeUpdateEvent.usecase';
import { DeleteCacheDataUseCase } from '@application/useCases/common/deleteCacheData.usecase';
import { AnimeEventController } from '@presentation/controllers/animeEvent.controller';
import { MediaEventController } from '@presentation/controllers/mediaEvent.controller';
import { HealthCheckController } from '@presentation/controllers/healthCheck.controller';
import { UpdateAvatarUseCase } from '@application/useCases/profile/updateAvatar.usecase';
import { BookmarkCountUseCase } from '@application/useCases/bookmark/bookmarkCount.usecase';
import { WatchStatisticsUseCase } from '@application/useCases/watchHistory/watchStatistics.usecase';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [
        appConfig,
        prismaDatabaseConfig,
        redisDatabaseConfig,
        jwksConfig,
        jwtConfig,
        rabbitConfig,
      ],
    }),
    AppLoggerModule.forRoot('USER_SERVICE'),
    ScheduleModule.forRoot(),
    RabbitMqModule.registerRetryTopology(USER_RETRY_TOPOLOGIES),
    ClsModule,
    RedisModule.register(),
    GRpcModule.register(
      'ANIME_GRPC_CLIENT',
      PROTO_PACKAGES.ANIME,
      PROTO_PATHS.ANIME,
      GRPC_URL.ANIME,
    ),
  ],
  controllers: [
    UserController,
    AccountEventController,
    CommentController,
    BookmarkController,
    WatchHistoryController,
    EpisodeEventController,
    AnimeEventController,
    MediaEventController,
    HealthCheckController,
  ],
  providers: [
    { provide: CACHE_DATA, useClass: CacheService },
    { provide: PAYLOAD_MAPPER, useClass: PayloadMapper },
    {
      provide: EPISODE_SNAPSHOT_REPOSITORY,
      useClass: EpisodeSnapshotRepository,
    },
    { provide: WATCH_HISTORY_REPOSITORY, useClass: WatchHistoryRepository },
    { provide: APP_INTERCEPTOR, useClass: FormatResponse },
    { provide: ANIME_CLIENT, useClass: AnimeClient },
    { provide: USER_CLIENT, useClass: UserClient },
    { provide: TRANSACTION_ROLLBACK_ERROR, useClass: PrismaUnitOfWork },
    {
      provide: USER_PROFILE_REPOSITORY,
      useClass: UserProfileRepository,
    },
    { provide: COMMENT_REPOSITORY, useClass: CommentRepository },
    { provide: BOOKMARK_REPOSITORY, useClass: BookmarkRepository },
    { provide: ANIME_SNAPSHOT_REPOSITORY, useClass: AnimeSnapshotRepository },
    {
      provide: APP_FILTER,
      useClass: PrismaExceptionFilter,
    },
    PrismaService,
    DeleteProfileUseCase,
    GetProfileUseCase,
    UpdateProfileUseCase,
    CreateProfileUseCase,
    CreateCommentUseCase,
    UpdateCommentUseCase,
    DeleteCommentUseCase,
    GetRootCommentUseCase,
    GetReplyCommentUseCase,
    CreateBookmarkUsecase,
    DeleteBookmarkUseCase,
    GetBookmarksUseCase,
    PrismaTransaction,
    AnimeClient,
    BookmarkRepository,
    AnimeSnapshotRepository,
    WatchProgressCache,
    DeleteHistoryUseCase,
    HandleWatchHistory,
    WatchHistoryScheduler,
    DeleteAllHistoryUseCase,
    GetWatchHistoryUseCase,
    EpisodeEventDeleteUseCase,
    AnimeDeleteEventUseCase,
    AnimeUpdateEventUseCase,
    DeleteCacheDataUseCase,
    UpdateAvatarUseCase,
    BookmarkCountUseCase,
    WatchStatisticsUseCase,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
