import { IntersectionType, OmitType } from '@nestjs/swagger';
import { CreateAnimeDto } from '../requests/createAnime.dto';
import { IdDto } from '@packages/api-docs';

export class AnimeResponseDto extends IntersectionType(
  OmitType(CreateAnimeDto, [
    'isPublished',
    'franchiseName',
    'franchiseDescription',
  ] as const),
  IdDto,
) {}
