import { Module } from '@nestjs/common';
import { AnimeSearchService } from '../services/anime-search.service';
import { ElasticsearchModule } from './elasticsearch.module';

@Module({
  imports: [ElasticsearchModule],
  providers: [AnimeSearchService],
  exports: [AnimeSearchService],
})
export class AnimeSearchModule {}
