import { Episode } from '@domain/entities/episode/episode.entity';
import { AnimeId } from '@domain/value-objects/animeId.vo';
import { EpisodeId } from '@domain/value-objects/episodeId.vo';
import { AppError } from '@packages/pattern';
import { Result } from 'neverthrow';

export const EPISODE_REPOSITORY = 'IEpisodeRepository';

export interface IEpisodeRepository {
  findByAnimeIdAndEpisodeNumber(
    animeId: AnimeId,
    episodeNumber: number,
  ): Promise<Result<Episode | null, AppError>>;

  findById(episodeId: EpisodeId): Promise<Episode | null>;

  insertEpisode(
    episode: Episode,
    animeId: AnimeId,
  ): Promise<Result<void, AppError>>;

  updateEpisode(
    episode: Episode,
    animeId: AnimeId,
  ): Promise<Result<void, AppError>>;

  deleteEpisode(episodeId: EpisodeId): Promise<Result<void, AppError>>;

  last(animeId: AnimeId): Promise<number | null>;
}
