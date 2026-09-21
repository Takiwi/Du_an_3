import { AnimeRelation } from '@domain/entities/animeRelation/animeRelation.entity';
import { AnimeId } from '@domain/value-objects/animeId.vo';
import { AppError } from '@packages/pattern';
import { Result } from 'neverthrow';

export const ANIME_RELATION_REPOSITORY = 'IAnimeRelationRepository';

export interface IAnimeRelationRepository {
  insertAnimeRelation(
    animeRelation: AnimeRelation,
  ): Promise<Result<void, AppError>>;
  isCreateCycle(fromAnimeId: AnimeId, toAnimeId: AnimeId): Promise<boolean>;
  existsBetween(fromAnimeId: AnimeId, toAnimeId: AnimeId): Promise<boolean>;
}
