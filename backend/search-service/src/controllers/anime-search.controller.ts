import { Controller, Get, Query } from '@nestjs/common';
import { AnimeService } from '../services/anime.service';

@Controller('anime')
export class AnimeSearchController {
  constructor(private readonly animeService: AnimeService) {}

  @Get('search')
  async search(@Query('q') q: string) {
    return this.animeService.searchAnime(q);
  }
}
