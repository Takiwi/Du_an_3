import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import prismaDatabaseConfig from './config/prismaDatabase.config';
import { ClsModule, RequestIdMiddleware } from '@packages/request-context';
import { PrismaService } from '@infrastructure/database/prisma.service';
import appConfig from './config/app.config';
import rabbitmqConfig from './config/rabbitmq.config';
import { AnimeController } from '@presentation/controllers/anime.controller';
import { CreateAnimeUseCase } from '@application/usecase/anime/createAnime.usecase';
import { CreateAnimeRelationUseCase } from '@application/usecase/animeRelation/createAnimeRelation.usecase';
import { ANIME_REPOSITORY } from '@domain/repositories/IAnime.repository';
import { AnimeRepository } from '@infrastructure/repositories/anime.respository';
import { ANIME_RELATION_REPOSITORY } from '@domain/repositories/IAnimeRelation.repository';
import { AnimeRelationRepository } from '@infrastructure/repositories/animeRelation.repository';
import { TRANSACTION_ROLLBACK_ERROR } from '@application/ports/IUnitOfWork.port';
import { PrismaUnitOfWork } from '@infrastructure/services/prismaUnitOfWork.service';
import { AnimeSearch } from '@infrastructure/services/animeSearch.service';
import { ANIME_SEARCH } from '@application/ports/IAnimeSearch.port';
import { PrismaTransaction } from '@infrastructure/services/prisma-transaction-context.service';
import { RabbitMqModule } from './modules/rabbitMq.module';
import { APP_FILTER } from '@nestjs/core';
import { AnimeExceptionFilter } from '@presentation/filters/animeExceptions.filter';
import { AppLoggerModule } from '@packages/logging';
import { RedisModule } from './modules/redis.module';
import redisConfig from './config/redis.config';
import { RedisCache } from '@infrastructure/services/redisCache.service';
import { UpdateAnimeUseCase } from '@application/usecase/anime/updateAnime.usecase';
import { DeleteAnimeUseCase } from '@application/usecase/anime/deleteAnime.usecase';
import { ANIME_EVENT_TOKEN } from '@application/ports/IAnimeEvent.port';
import { AnimeEventService } from '@infrastructure/services/animeEvent.service';
import { CATEGORY_REPOSITORY_TOKEN } from '@domain/repositories/ICategory.repository';
import { CategoryRepository } from '@infrastructure/repositories/category.repository';

@Module({
  imports: [
    ClsModule,
    RabbitMqModule,
    AppLoggerModule.forRoot('anime-service'),
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, prismaDatabaseConfig, rabbitmqConfig, redisConfig],
    }),
    RedisModule.registerAsync(),
  ],
  controllers: [AnimeController],
  providers: [
    { provide: APP_FILTER, useClass: AnimeExceptionFilter },
    { provide: ANIME_REPOSITORY, useClass: AnimeRepository },
    { provide: ANIME_RELATION_REPOSITORY, useClass: AnimeRelationRepository },
    { provide: TRANSACTION_ROLLBACK_ERROR, useClass: PrismaUnitOfWork },
    { provide: ANIME_SEARCH, useClass: AnimeSearch },
    { provide: ANIME_EVENT_TOKEN, useClass: AnimeEventService },
    { provide: CATEGORY_REPOSITORY_TOKEN, useClass: CategoryRepository },
    RedisCache,
    PrismaService,
    PrismaTransaction,
    CreateAnimeUseCase,
    UpdateAnimeUseCase,
    DeleteAnimeUseCase,
    CreateAnimeRelationUseCase,
  ],
  exports: [PrismaService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
