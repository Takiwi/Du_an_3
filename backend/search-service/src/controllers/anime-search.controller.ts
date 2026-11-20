import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AnimeService } from '../services/anime.service';
import {
  Roles,
  Permissions,
  RoleAndPermissionGuard,
} from '@packages/authorization';

@UseGuards(RoleAndPermissionGuard)
@Controller('anime')
export class AnimeSearchController {
  constructor(private readonly animeService: AnimeService) {}

  @Roles('ADMIN', 'USER')
  @Permissions('ANIME_DATA:READ')
  @Get('search')
  async search(@Query('q') q: string) {
    return this.animeService.searchAnime(q);
  }
}
