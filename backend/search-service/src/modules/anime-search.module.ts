import { Module } from '@nestjs/common';
import { AnimeService } from '../services/anime.service';
import { ElasticsearchModule } from './elasticsearch.module';

@Module({
  imports: [ElasticsearchModule],
  providers: [AnimeService],
  exports: [AnimeService],
})
export class AnimeSearchModule {}
