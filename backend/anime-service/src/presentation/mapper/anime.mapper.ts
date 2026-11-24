import { GetAnimeListOutput } from '@application/usecase/anime/anime.contract';
import { Anime } from '@domain/entities/anime/anime.entity';
import {
  AnimeListResponseDto,
  AnimeResponseDto,
} from '@presentation/dto/responses/animeResponse.dto';

export class AnimeResponse {
  static toDto = (anime: Anime): AnimeResponseDto => {
    return {
      id: anime.getId().toString(),
      title: anime.getTitle(),
      author: anime.getAuthor(),
      studio: anime.getStudio(),
      season: anime.getReleaseSchedule().getSeason(),
      status: anime.getStatus(),
      type: anime.getType(),
      views: anime.getViews(),
      rating: anime.getRating().getAverageScore(),
      categories: anime.getCategories().map((cate) => cate.toString()),
      releaseDate: anime.getReleaseSchedule().getReleaseDate(),
      description: anime.getDescription()?.getValue() ?? null,
    };
  };

  static toPaginationDto = (
    results: GetAnimeListOutput,
  ): AnimeListResponseDto => {
    return new AnimeListResponseDto(
      results.items.map((result) => AnimeResponse.toDto(result)),
      results.pagination,
    );
  };
}
