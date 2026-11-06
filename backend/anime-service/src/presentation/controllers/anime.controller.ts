import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiCommonErrors } from '@packages/api-docs';
import { CreateAnimeDto } from '../dto/requests/createAnime.dto';
import { animeMapper } from '@presentation/mapper/anime.mapper';
import { UpdateAnimeUseCase } from '@application/usecase/anime/updateAnime.usecase';
import { UpdateAnimeDto } from '@presentation/dto/requests/updateAnime.dto';
import { DeleteAnimeUseCase } from '@application/usecase/anime/deleteAnime.usecase';
import { CreateAnimeWithFranchiseUseCase } from '@application/usecase/anime/createAnimeWithFranchise.usecase';
import { AnimeDetailsUseCase } from '@application/usecase/anime/animeDetails.usecase';
import { RoleAndPermissionGuard } from '@packages/authorization';
@ApiCommonErrors()
@UseGuards(RoleAndPermissionGuard)
@Controller('anime')
export class AnimeController {
  constructor(
    private readonly createAnimeWithFranchiseUseCase: CreateAnimeWithFranchiseUseCase,
    private readonly updateAnimeUseCase: UpdateAnimeUseCase,
    private readonly deleteAnimeUseCase: DeleteAnimeUseCase,
    private readonly animeDetailsUseCase: AnimeDetailsUseCase,
  ) {}

  @Post('create')
  async create(@Body() createAnimeDto: CreateAnimeDto) {
    const result =
      await this.createAnimeWithFranchiseUseCase.execute(createAnimeDto);

    if (result.isErr()) throw result.error;

    return animeMapper(result.value);
  }

  @Patch('update/:id')
  async update(@Param() id: string, @Body() updateAnimeDto: UpdateAnimeDto) {
    const result = await this.updateAnimeUseCase.execute(id, updateAnimeDto);

    if (result.isErr()) throw result.error;

    return animeMapper(result.value);
  }

  @Delete('delete/:id')
  async delete(@Param() id: string) {
    const result = await this.deleteAnimeUseCase.execute(id);

    if (result.isErr()) throw result.error;
  }

  @Get('/:id')
  async detail(@Param() id: string) {
    const result = await this.animeDetailsUseCase.execute(id);

    if (result.isErr()) throw result.error;

    return result.value;
  }
}
