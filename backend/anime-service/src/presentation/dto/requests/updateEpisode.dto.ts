import { UpdateEpisodeInput } from '@application/usecase/episode/episode.contract';
import { ApiProperty } from '@nestjs/swagger';
import { IsPositive, IsString, IsUUID } from 'class-validator';

export class UpdateEpisodeDto implements UpdateEpisodeInput {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000', description: 'UUID of the anime' })
  @IsUUID('4', { message: 'This is a required UUID' })
  animeId: string;

  @ApiProperty({ example: 1, description: 'Episode sequence number' })
  @IsPositive({ message: 'This must be a number greater than 0' })
  episodeNumber: number;

  @ApiProperty({ example: 'media-asset-uuid-1234', description: 'Associated video media asset ID' })
  @IsString({ message: 'This is a required string.' })
  videoMediaId: string;

  constructor(animeId: string, episodeNumber: number, videoMediaId: string) {
    this.animeId = animeId;
    this.episodeNumber = episodeNumber;
    this.videoMediaId = videoMediaId;
  }
}
