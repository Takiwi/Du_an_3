import {
  ANIME_REPOSITORY,
  type IAnimeRepository,
} from '@domain/repositories/IAnime.repository';
import {
  ANIME_RATING_REPOSITORY,
  type IAnimeRatingRepository,
} from '@domain/repositories/IAnimeRating.repository';
import { AnimeId } from '@domain/value-objects/animeId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { AnimeResponseDto } from '@presentation/dto/responses/animeResponse.dto';
import { animeMapper } from '@presentation/mapper/anime.mapper';

export interface AnimeRankResponseDto {
  rank: number;
  anime: AnimeResponseDto;
  weightedScore: number;
  rating: number;
  voteCount: number;
}

@Injectable()
export class GetRankUseCase {
  constructor(
    @Inject(ANIME_RATING_REPOSITORY)
    private readonly animeRatingRepository: IAnimeRatingRepository,
    @Inject(ANIME_REPOSITORY)
    private readonly animeRepository: IAnimeRepository,
  ) {}

  async execute(
    limit: number = 50,
    offset: number = 0,
  ): Promise<AnimeRankResponseDto[]> {
    const rankings = await this.animeRatingRepository.getRanking(limit, offset);

    if (rankings.length === 0) {
      return [];
    }

    const animeIds = rankings.map((r) => AnimeId.reconstitute(r.animeId));
    const animes = await this.animeRepository.findManyById(animeIds);
    const animeMap = new Map(animes.map((a) => [a.getId().toString(), a]));

    const result: AnimeRankResponseDto[] = [];
    rankings.forEach((r, index) => {
      const anime = animeMap.get(r.animeId);
      if (anime) {
        result.push({
          rank: offset + index + 1,
          anime: animeMapper(anime),
          weightedScore: r.weightedScore,
          rating: r.averageScore,
          voteCount: r.count,
        });
      }
    });

    return result;
  }
}
