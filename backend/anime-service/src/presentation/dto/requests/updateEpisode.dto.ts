import { UpdateEpisodeInput } from '@application/usecase/episode/episode.contract';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsPositive, IsString } from 'class-validator';

export class UpdateEpisodeDto implements UpdateEpisodeInput {
  @ApiPropertyOptional({
    example: 'Episode 1: The Beginning',
    description: 'Title of the episode',
  })
  @IsOptional()
  @IsString({ message: 'This must be a string.' })
  title?: string;

  @ApiPropertyOptional({ example: 1, description: 'Episode sequence number' })
  @IsOptional()
  @IsPositive({ message: 'This must be a number greater than 0' })
  episodeNumber?: number;

  @ApiPropertyOptional({
    example: 'media-asset-uuid-1234',
    description: 'Associated video media asset ID',
  })
  @IsOptional()
  @IsString({ message: 'This must be a string.' })
  videoMediaId?: string;
}
