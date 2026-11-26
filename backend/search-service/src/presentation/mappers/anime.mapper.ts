import { GetListOutput } from '@packages/api-docs';
import { Anime } from 'src/application/usecase/search.contract';
import {
  AnimeListResponseDto,
  AnimeResponseDto,
} from '../dto/animeResponse.dto';

export class AnimeMapper {
  static toDto(anime: Anime): AnimeResponseDto {
    return new AnimeResponseDto({
      id: anime.id,
      title: anime.title,
      author: anime.author,
      studio: anime.studio,
      releaseYear: anime.releaseYear,
      season: anime.season,
      categories: anime.categories,
      status: anime.status,
      type: anime.type,
      views: anime.views,
      rating: anime.rating,
      poster: anime.poster,
    });
  }

  static toPaginationDto(results: GetListOutput<Anime>): AnimeListResponseDto {
    return new AnimeListResponseDto(
      results.items.map((item) => AnimeMapper.toDto(item)),
      results.pagination,
    );
  }
}

export { AnimeMapper as AnimeResponse };
