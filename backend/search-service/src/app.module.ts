import { Module } from '@nestjs/common';
import { ElasticsearchModule } from './modules/elasticsearch.module';
import { AnimeSearchModule } from './modules/anime-search.module';
import { AnimeSearchController } from './controllers/anime-search.controller';
import { AnimeGrpcController } from './controllers/animeGrpc.controller';
import { AnimeRabbitMqController } from './controllers/animeRabbitMq.controller';
import { AppLoggerModule } from '@packages/logging';
import { ConfigModule } from '@nestjs/config';
import appConfig from './configs/app.config';
import elasticsearchConfig from './configs/elasticsearch.config';

@Module({
  imports: [
    ElasticsearchModule,
    AnimeSearchModule,
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, elasticsearchConfig],
    }),
    AppLoggerModule.forRoot('Search-service'),
  ],
  controllers: [
    AnimeSearchController,
    AnimeGrpcController,
    AnimeRabbitMqController,
  ],
})
export class AppModule {}
