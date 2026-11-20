import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ElasticsearchModule } from './modules/elasticsearch.module';
import { AnimeSearchController } from './controllers/anime-search.controller';
// import { AnimeGrpcController } from './controllers/animeGrpc.controller';
import { AnimeRabbitMqController } from './controllers/animeRabbitMq.controller';
import { AppLoggerModule } from '@packages/logging';
import { ClsModule, RequestIdMiddleware } from '@packages/request-context';
import { ConfigModule } from '@nestjs/config';
import appConfig from './configs/app.config';
import elasticsearchConfig from './configs/elasticsearch.config';
import { rabbitmqConfig, RabbitMqModule } from '@packages/messaging';
import { AnimeService } from './services/anime.service';

@Module({
  imports: [
    ClsModule,
    ElasticsearchModule.register(),
    RabbitMqModule.register({ name: 'SEARCH_SERVICE' }),
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, elasticsearchConfig, rabbitmqConfig],
    }),
    AppLoggerModule.forRoot('SEARCH_SERVICE'),
  ],
  controllers: [
    AnimeSearchController,
    // AnimeGrpcController,
    AnimeRabbitMqController,
  ],
  providers: [AnimeService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
