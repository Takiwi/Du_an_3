import { AnimeSnapshot } from '@domain/entities/animeSnapshot/animeSnapshot.entity';
import { GetListOutput } from '@packages/api-docs';
import {
  BookmarkItemResponseDto,
  BookmarkListResponseDto,
} from '../dto/responses/bookmarkResponse.dto';

export class BookmarkMapper {
  static toItemDto(entity: AnimeSnapshot): BookmarkItemResponseDto {
    return new BookmarkItemResponseDto({
      id: entity.getId().toString(),
      title: entity.getTitle(),
      poster: entity.getPoster() ? entity.getPoster()!.toString() : null,
      updateAt: entity.getUpdateAt(),
    });
  }

  static toPaginationDto(
    results: GetListOutput<AnimeSnapshot>,
  ): BookmarkListResponseDto {
    return new BookmarkListResponseDto(
      results.items.map((result) => BookmarkMapper.toItemDto(result)),
      results.pagination,
    );
  }
}

export { BookmarkMapper as BookmarkResponse };
