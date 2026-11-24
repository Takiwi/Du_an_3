import { Episode } from '@domain/entities/episode/episode.entity';
import { GetListOutput } from '@packages/api-docs';
import {
  EpisodeListResponseDto,
  EpisodeResponseDto,
} from '@presentation/dto/responses/episodeResponse.dto';

export class EpisodeResponse {
  static toDto = (episode: Episode): EpisodeResponseDto => {
    const duration = episode.getDuration();
    return {
      id: episode.getId().toString(),
      title: episode.getTitle(),
      episodeNumber: episode.getEpisodeNumber(),
      videoMediaId: episode.getVideoMediaId(),
      duration: duration !== null ? Number(duration) : null,
      status: episode.getStatus(),
      thumbnail: episode.getThumbnail(),
    };
  };

  static toPaginationDto = (
    results: GetListOutput<Episode>,
  ): EpisodeListResponseDto => {
    return new EpisodeListResponseDto(
      results.items.map((result) => EpisodeResponse.toDto(result)),
      results.pagination,
    );
  };
}
