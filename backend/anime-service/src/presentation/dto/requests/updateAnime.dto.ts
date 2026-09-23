import { IntersectionType } from '@nestjs/swagger';
import { CreateAnimeDto } from './createAnime.dto';
import { IdResponseDto } from '@packages/api-docs';

export class UpdateAnimeDto extends IntersectionType(
  CreateAnimeDto,
  IdResponseDto,
) {}
