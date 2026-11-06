import { CreateEpisodeInput } from '@application/usecase/episode/episode.contract';
import { IsString, IsUUID } from 'class-validator';

export class CreateEpisodeDto implements CreateEpisodeInput {
  @IsString({ message: 'This is a required string.' })
  title: string;

  @IsUUID('4', { message: 'This is a required UUID' })
  animeId: string;

  constructor(title: string, animeId: string) {
    this.title = title;
    this.animeId = animeId;
  }
}
