import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AnimeService } from '../services/anime.service';

@ApiTags('Search')
@Controller('anime')
export class AnimeSearchController {
  constructor(private readonly animeService: AnimeService) {}

  @ApiOperation({
    summary: 'Tìm kiếm anime',
    description:
      'Tìm kiếm danh sách anime theo từ khóa thông qua Elasticsearch',
  })
  @ApiQuery({
    name: 'q',
    description: 'Từ khóa tìm kiếm anime',
    required: false,
    example: 'Naruto',
  })
  @ApiResponse({
    status: 200,
    description: 'Kết quả tìm kiếm anime',
  })
  @Get('search')
  async search(@Query('q') q: string) {
    return this.animeService.searchAnime(q);
  }
}
