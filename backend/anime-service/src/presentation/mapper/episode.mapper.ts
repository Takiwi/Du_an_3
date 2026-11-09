import { Episode } from '@domain/entities/episode/episode.entity';
import { EpisodeResponseDto } from '@presentation/dto/responses/episodeResponse.dto';

export const episodeMapper = (episode: Episode): EpisodeResponseDto => {
  const duration = episode.getDuration();
  return {
    id: episode.getId().toString(),
    title: episode.getTitle(),
    episodeNumber: episode.getEpisodeNumber(),
    videoMediaId: episode.getVideoMediaId(),
    duration: duration !== null ? Number(duration) : null,
    status: episode.getStatus(),
  };
};
