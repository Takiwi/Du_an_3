import { PartialType } from '@nestjs/swagger';
import { CreateAnimeDto } from './createAnime.dto';

export class UpdateAnimeDto extends PartialType(CreateAnimeDto) {}
