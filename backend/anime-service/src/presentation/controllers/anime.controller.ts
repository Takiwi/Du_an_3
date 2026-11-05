import {
  Body,
  Controller,
  Delete,
  Get,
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
import { ClsService } from '@packages/request-context';
@ApiCommonErrors()
@UseGuards(RoleAndPermissionGuard)
@Controller('anime')
export class AnimeController {
  constructor(
    private readonly createAnimeWithFranchiseUseCase: CreateAnimeWithFranchiseUseCase,
    private readonly updateAnimeUseCase: UpdateAnimeUseCase,
    private readonly deleteAnimeUseCase: DeleteAnimeUseCase,
    private readonly animeDetailsUseCase: AnimeDetailsUseCase,
    private readonly clsService: ClsService,
  ) {}

  @Post('create')
  async create(@Body() createAnimeDto: CreateAnimeDto) {
    const result =
      await this.createAnimeWithFranchiseUseCase.execute(createAnimeDto);

    if (result.isErr()) throw result.error;

    return animeMapper(result.value);
  }

  @Patch('update')
  async update(@Body() updateAnimeDto: UpdateAnimeDto) {
    const id = this.clsService.get('userId') as string;

    const result = await this.updateAnimeUseCase.execute(id, updateAnimeDto);

    if (result.isErr()) throw result.error;

    return animeMapper(result.value);
  }

  @Delete('delete')
  async delete() {
    const id = this.clsService.get('userId') as string;

    const result = await this.deleteAnimeUseCase.execute(id);

    if (result.isErr()) throw result.error;
  }

  @Get('detail')
  async detail() {
    const id = this.clsService.get('userId') as string;

    const result = await this.animeDetailsUseCase.execute(id);

    if (result.isErr()) throw result.error;

    return result.value;
  }
}
