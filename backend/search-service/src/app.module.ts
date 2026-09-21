import { Module } from '@nestjs/common';
import { ElasticsearchModule } from './modules/elasticsearch.module';
import { AnimeSearchModule } from './modules/anime-search.module';
import { AnimeSearchController } from './controllers/anime-search.controller';
import { AnimeGrpcController } from './controllers/animeGrpc.controller';
import { RabbitMqModule } from './modules/rabbitMq.module';
import { AnimeRabbitMqController } from './controllers/animeRabbitMq.controller';

@Module({
  imports: [ElasticsearchModule, AnimeSearchModule, RabbitMqModule],
  controllers: [
    AnimeSearchController,
    AnimeGrpcController,
    AnimeRabbitMqController,
  ],
})
export class AppModule {}
