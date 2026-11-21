import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppLoggerModule } from '@packages/logging';
import { USER_PROFILE_REPOSITORY_TOKEN } from './domain/repositories/IUserProfile.repository';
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
  ],
  controllers: [UserController, RabbitMqController, CommentController],
  providers: [
    { provide: APP_INTERCEPTOR, useClass: FormatResponse },
    { provide: MEDIA_CLIENT_TOKEN, useClass: MediaClient },
    { provide: TRANSACTION_ROLLBACK_ERROR, useClass: PrismaUnitOfWork },
    {
      provide: USER_PROFILE_REPOSITORY_TOKEN,
      useClass: UserProfileRepository,
    },
    { provide: COMMENT_REPOSITORY, useClass: CommentRepository },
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
    PrismaTransaction,
    MediaClient,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
