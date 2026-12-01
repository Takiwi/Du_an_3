import { AppError } from '@packages/pattern';
import { Result } from 'neverthrow';
import z from 'zod';

export const PAYLOAD_MAPPER = 'IPayloadMapper';

export interface IPayloadMapper {
  toCacheValue<T>(value: T, schema: z.ZodType): Result<string, AppError>;
}
