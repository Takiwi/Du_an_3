import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ElasticsearchModule } from './modules/elasticsearch.module';
import { AppLoggerModule } from '@packages/logging';
import { ClsModule, RequestIdMiddleware } from '@packages/request-context';
import { ConfigModule } from '@nestjs/config';
import appConfig from './configs/app.config';
import elasticsearchConfig from './configs/elasticsearch.config';
import {
  rabbitmqConfig,
  RabbitMqModule,
  SEARCH_ANIME_TOPOLOGY,
} from '@packages/messaging';
import { AnimeSearchController } from './presentation/controllers/anime-search.controller';
import { AnimeRabbitMqController } from './presentation/controllers/animeRabbitMq.controller';
import { HealthCheckController } from './presentation/controllers/healthCheck.controller';
import { AnimeService } from './infrastructure/services/anime.service';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { FormatResponse } from './presentation/interceptors/formatResponse.interceptor';
import { SearchExceptionFilter } from './presentation/filters/searchExceptions.filter';
import { AnimeSearchUseCase } from './application/usecase/animeSearch.usecase';
import { SEARCH_TOKEN } from './application/ports/ISearch.port';
import { AnimeSearchService } from './infrastructure/services/search.service';

@Module({
  imports: [
    ClsModule,
    ElasticsearchModule.register(),
    RabbitMqModule.registerRetryTopology(SEARCH_ANIME_TOPOLOGY),
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, elasticsearchConfig, rabbitmqConfig],
    }),
    AppLoggerModule.forRoot('SEARCH_SERVICE'),
  ],
  controllers: [
    AnimeSearchController,
    AnimeRabbitMqController,
    HealthCheckController,
  ],
  providers: [
    { provide: APP_INTERCEPTOR, useClass: FormatResponse },
    { provide: APP_FILTER, useClass: SearchExceptionFilter },
    { provide: SEARCH_TOKEN, useClass: AnimeSearchService },
    AnimeSearchUseCase,
    AnimeService,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
