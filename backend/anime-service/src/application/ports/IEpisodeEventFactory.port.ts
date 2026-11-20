import { AppError } from '@packages/pattern';
import { Result } from 'neverthrow';

export const EPISODE_EVENT_FACTORY = 'IEpisodeEventFactory';

export interface IEpisodeEventFactory {
  deletedEpisodeEvent(episodeId: string): Result<object, AppError>;
}
