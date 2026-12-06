import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  ApiCommonErrors,
  ApiSuccessResponse,
  ApplyApiErrorsResponse,
} from '@packages/api-docs';
import { AnimeSearchUseCase } from 'src/application/usecase/animeSearch.usecase';
import { ERROR_DEFINITIONS } from '../configs/error.config';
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
      'Tìm kiếm, lọc và sắp xếp danh sách anime theo từ khóa, tác giả, studio, mùa, năm, thể loại, trạng thái và định dạng thông qua Elasticsearch',
  })
  @ApiSuccessResponse({
    status: 200,
    model: AnimeListResponseDto,
    message: 'Search anime successfully',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'INVALID_PAGE',
    'INVALID_LIMIT',
    'INVALID_RELEASE_YEAR',
    'VALIDATION_ERROR',
  ])
  @Get('search')
  async search(@Query() animeSearchQueryDto: AnimeSearchQueryDto) {
    const result = await this.animeSearchUseCase.execute(animeSearchQueryDto);

    if (result.isErr()) throw result.error;

    return AnimeMapper.toPaginationDto(result.value);
  }
}
