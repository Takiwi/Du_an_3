import { Body, Controller, Delete, Param, Patch, Post } from '@nestjs/common';
import { ApiCommonErrors } from '@packages/api-docs';
import { CreateAnimeDto } from '../dto/requests/createAnime.dto';
import { CreateAnimeUseCase } from '@application/usecase/anime/createAnime.usecase';
import { animeMapper } from '@presentation/mapper/anime.mapper';
import { RelationAnimeDto } from '@presentation/dto/requests/relationAnime.dto';
import { CreateAnimeRelationUseCase } from '@application/usecase/animeRelation/createAnimeRelation.usecase';
import { UpdateAnimeUseCase } from '@application/usecase/anime/updateAnime.usecase';
import { UpdateAnimeDto } from '@presentation/dto/requests/updateAnime.dto';
import { DeleteAnimeUseCase } from '@application/usecase/anime/deleteAnime.usecase';

@ApiCommonErrors()
@Controller('anime')
export class AnimeController {
  constructor(
    private readonly createAnimeUseCase: CreateAnimeUseCase,
    private readonly updateAnimeUseCase: UpdateAnimeUseCase,
    private readonly deleteAnimeUseCase: DeleteAnimeUseCase,
    private readonly createAnimeRelationUseCase: CreateAnimeRelationUseCase,
  ) {}

  @Post('create')
  async create(@Body() createAnimeDto: CreateAnimeDto) {
    const result = await this.createAnimeUseCase.execute(createAnimeDto);

    if (result.isErr()) throw result.error;

    return animeMapper(result.value, createAnimeDto.description);
  }

  @Patch('update/:id')
  async update(
    @Param('id') id: string,
    @Body() updateAnimeDto: UpdateAnimeDto,
  ) {
    const result = await this.updateAnimeUseCase.execute({
      ...updateAnimeDto,
      id,
    });

    if (result.isErr()) throw result.error;

    return animeMapper(result.value, ''); // I am setting a temporary value for the `description` variable; I will reset it later.
  }

  @Delete('delete/:id')
  async delete(@Param() id: string) {
    const result = await this.deleteAnimeUseCase.execute(id);

    if (result.isErr()) throw result.error;
  }

  // Anime relation
  @Post('create-relation')
  async createRelation(@Body() createRelationDto: RelationAnimeDto) {
    const result =
      await this.createAnimeRelationUseCase.execute(createRelationDto);

    if (result.isErr()) throw result.error;

    return result.value;
  }
}
