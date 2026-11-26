import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiCommonErrors, ApiSuccessResponse } from '@packages/api-docs';
import { AnimeSearchUseCase } from 'src/application/usecase/animeSearch.usecase';
import { AnimeListResponseDto } from '../dto/animeResponse.dto';
import { AnimeSearchQueryDto } from '../dto/animeSearch.dto';
import { AnimeMapper } from '../mappers/anime.mapper';

@ApiTags('Search')
@ApiCommonErrors()
@Controller('anime')
export class AnimeSearchController {
  constructor(private readonly animeSearchUseCase: AnimeSearchUseCase) {}

  @ApiOperation({
    summary: 'Tìm kiếm anime',
    description:
      'Tìm kiếm và lọc danh sách anime theo từ khóa, tác giả, studio, mùa, thể loại, trạng thái và định dạng thông qua Elasticsearch',
  })
  @ApiSuccessResponse({
    status: 200,
    model: AnimeListResponseDto,
    message: 'Search anime successfully',
  })
  @Get('search')
  async search(@Query() animeSearchQueryDto: AnimeSearchQueryDto) {
    const result = await this.animeSearchUseCase.execute(animeSearchQueryDto);

    return AnimeMapper.toPaginationDto(result);
  }
}
