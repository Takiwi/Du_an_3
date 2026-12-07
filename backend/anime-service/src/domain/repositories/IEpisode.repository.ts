import { Episode } from '@domain/entities/episode/episode.entity';
import { AnimeId } from '@domain/value-objects/animeId.vo';
import { EpisodeId } from '@domain/value-objects/episodeId.vo';

export const EPISODE_REPOSITORY = 'IEpisodeRepository';

export type EpisodeListOutput = {
  items: Episode[];
  total: number;
};

export interface ConfirmEpisodeOutput {
  animeId: string;
  episode: Episode;
  updateAt: Date;
}

export interface IEpisodeRepository {
  findByAnimeIdAndEpisodeNumber(
    animeId: AnimeId,
    episodeNumber: number,
  ): Promise<Episode | null>;

  findById(episodeId: EpisodeId): Promise<Episode | null>;

  countEpisodeByAnimeId(animeId: AnimeId): Promise<number>;

  findByVideoMediaId(videoMediaId: string): Promise<Episode | null>;

  insertEpisode(episode: Episode, animeId: AnimeId): Promise<void>;

  updateEpisode(episode: Episode): Promise<void>;

  updateEpisodeStatusAndDuration(episode: Episode): Promise<void>;

  deleteEpisode(episodeId: EpisodeId): Promise<void>;

  last(animeId: AnimeId): Promise<number | null>;

  getEpisodeList(
    animeId: string,
    limit: number,
    page: number,
  ): Promise<EpisodeListOutput>;

  confirmEpisode(episodeIds: EpisodeId[]): Promise<ConfirmEpisodeOutput[]>;
}
