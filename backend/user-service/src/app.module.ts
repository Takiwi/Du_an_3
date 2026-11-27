import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppLoggerModule } from '@packages/logging';
import { USER_PROFILE_REPOSITORY } from './domain/repositories/IUserProfile.repository';
import { UserProfileRepository } from './infrastructure/repositories/userProfile.repository';
import { GetProfileUseCase } from './application/useCases/getProfile/getProfile.usecase';
import { UpdateProfileUseCase } from './application/useCases/updateProfile/updateProfile.usecase';
import { CreateProfileUseCase } from './application/useCases/createProfile/createProfile.usecase';
import { UserController } from './presentation/controllers/user.controller';
import { CommentController } from './presentation/controllers/comment.controller';
import { PrismaService } from './infrastructure/database/prisma.service';
import appConfig from './config/app.config';
import prismaDatabaseConfig from './config/prismaDatabase.config';
import redisDatabaseConfig from './config/redisDatabase.config';
import { DeleteProfileUseCase } from '@application/useCases/deleteProfile/deleteProfile.usecase';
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
import { RabbitMqController } from '@presentation/controllers/rabbitMq.controller';
import { PrismaUnitOfWork } from '@infrastructure/services/prismaUnitOfWork.service';
import { PrismaTransaction } from '@infrastructure/services/prisma-transaction-context.service';
import { TRANSACTION_ROLLBACK_ERROR } from '@application/ports/IUnitOfWork.port';
import { RabbitMqModule } from '@packages/messaging';
import rabbitConfig from './config/rabbit.config';
import { RedisModule } from '@packages/redis';
import { MediaClient } from '@infrastructure/services/mediaClient.service';
import { MEDIA_CLIENT_TOKEN } from '@application/ports/IMediaClient.port';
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
import { CreateWatchHistoryUseCase } from '@application/useCases/watchHistory/createWatchHistory.usecase';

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
    RabbitMqModule.register({ name: 'USER_SERVICE' }), // currently not in use
    ClsModule,
    RedisModule.register(),
    GRpcModule.register(
      'MEDIA_GRPC_CLIENT',
      PROTO_PACKAGES.MEDIA,
      PROTO_PATHS.MEDIA,
      GRPC_URL.MEDIA,
    ),
    GRpcModule.register(
      'ANIME_GRPC_CLIENT',
      PROTO_PACKAGES.ANIME,
      PROTO_PATHS.ANIME,
      GRPC_URL.ANIME,
    ),
  ],
  controllers: [
    UserController,
    RabbitMqController,
    CommentController,
    BookmarkController,
    WatchHistoryController,
  ],
  providers: [
    {
      provide: EPISODE_SNAPSHOT_REPOSITORY,
      useClass: EpisodeSnapshotRepository,
    },
    { provide: WATCH_HISTORY_REPOSITORY, useClass: WatchHistoryRepository },
    { provide: APP_INTERCEPTOR, useClass: FormatResponse },
    { provide: MEDIA_CLIENT_TOKEN, useClass: MediaClient },
    { provide: ANIME_CLIENT, useClass: AnimeClient },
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
    MediaClient,
    AnimeClient,
    BookmarkRepository,
    AnimeSnapshotRepository,
    CreateWatchHistoryUseCase,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
