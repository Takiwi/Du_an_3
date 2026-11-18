import { CreateEpisodeInput } from '@application/usecase/episode/episode.contract';
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID } from 'class-validator';

export class CreateEpisodeDto implements CreateEpisodeInput {
  @ApiProperty({
    example: 'Episode 1: The Beginning',
    description: 'Title of the episode',
  })
  @IsString({ message: 'This is a required string.' })
  title: string;

  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'UUID of the anime',
  })
  @IsUUID('4', { message: 'This is a required UUID' })
  animeId: string;

  constructor(title: string, animeId: string) {
    this.title = title;
    this.animeId = animeId;
  }
}
