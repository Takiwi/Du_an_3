import { WatchHistoryWithEpisode } from '@domain/repositories/IWatchHistory.repository';
import { GetListOutput } from '@packages/api-docs';
import {
  WatchHistoryItemResponseDto,
  WatchHistoryListResponseDto,
} from '../dto/responses/watchHistoryResponse.dto';

export class WatchHistoryMapper {
  static toItemDto(
    entry: WatchHistoryWithEpisode,
  ): WatchHistoryItemResponseDto {
    const { history, episode } = entry;

    return new WatchHistoryItemResponseDto({
      episodeId: history.getEpisodeId().toString(),
      episodeTitle: episode.getTitle(),
      episodeNumber: episode.getEpisodeNumber(),
      thumbnail: episode.getThumbnail()?.toString() ?? null,
      duration: episode.getDuration(),
      progressSeconds: history.getProgressSeconds(),
      completed: history.getCompleted(),
      lastWatchAt: history.getLastWatchAt(),
    });
  }

  static toPaginationDto(
    results: GetListOutput<WatchHistoryWithEpisode>,
  ): WatchHistoryListResponseDto {
    return new WatchHistoryListResponseDto(
      results.items.map((result) => WatchHistoryMapper.toItemDto(result)),
      results.pagination,
    );
  }
}
