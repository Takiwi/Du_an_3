import { UpdateEpisodeInput } from '@application/usecase/episode/episode.contract';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class UpdateEpisodeDto implements UpdateEpisodeInput {
  @ApiPropertyOptional({
    example: 'Episode 1: The Beginning',
    description: 'Title of the episode',
  })
  @IsOptional()
  @IsString({ message: 'This must be a string.' })
  title?: string;
}
