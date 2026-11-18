import { AppError } from '@packages/pattern';
import { Result } from 'neverthrow';

export const EVENT_FACTORY_TOKEN = 'IEventFactory';

export interface IEventFactory {
  uploadedMediaMapper(
    objectKey: string,
    ownerId: string,
    purpose: string,
    mediaType: string,
  ): Result<unknown, AppError>;
}
