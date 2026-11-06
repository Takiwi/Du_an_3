import { UpdateEpisodeInput } from '@application/usecase/episode/episode.contract';
import { IsPositive, IsString } from 'class-validator';

export class UpdateEpisodeDto implements UpdateEpisodeInput {
  @IsString({ message: 'This is a required string.' })
  animeId: string;

  @IsPositive({ message: 'This must be a number greater than 0' })
  episodeNumber: number;

  @IsString({ message: 'This is a required string.' })
  videoMediaId: string;

  constructor(animeId: string, episodeNumber: number, videoMediaId: string) {
    this.animeId = animeId;
    this.episodeNumber = episodeNumber;
    this.videoMediaId = videoMediaId;
  }
}
