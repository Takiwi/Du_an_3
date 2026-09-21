import { Body, Controller, Patch, Post } from '@nestjs/common';
import { ApiCommonErrors } from '@packages/api-docs';
import { CreateAnimeDto } from '../dto/requests/createAnime.dto';
import { CreateAnimeUseCase } from '@application/usecase/anime/createAnime.usecase';
import { animeMapper } from '@presentation/mapper/anime.mapper';
import { RelationAnimeDto } from '@presentation/dto/requests/relationAnime.dto';
import { CreateAnimeRelationUseCase } from '@application/usecase/animeRelation/createAnimeRelation.usecase';

@ApiCommonErrors()
@Controller('anime/')
export class AnimeController {
  constructor(
    private readonly createAnimeUseCase: CreateAnimeUseCase,
    private readonly createAnimeRelationUseCase: CreateAnimeRelationUseCase,
  ) {}

  @Post('create')
  async create(@Body() createAnimeDto: CreateAnimeDto) {
    const result = await this.createAnimeUseCase.execute(createAnimeDto);

    if (result.isErr()) throw result.error;

    return animeMapper(result.value);
  }

  @Patch('update')
  update() {}

  @Post('create-relation')
  async createRelation(@Body() createRelationDto: RelationAnimeDto) {
    const result =
      await this.createAnimeRelationUseCase.execute(createRelationDto);

    if (result.isErr()) throw result.error;

    return result.value;
  }
}
