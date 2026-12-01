import { IPayloadMapper } from '@application/ports/IPayloadMapper.port';
import { Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import { ZodType } from 'zod';

@Injectable()
export class PayloadMapper implements IPayloadMapper {
  constructor() {}

  toCacheValue(value: unknown, schema: ZodType): Result<string, AppError> {
    const rawData = schema.safeParse(value);

    if (rawData.error)
      return err(new AppError('CONVERT_FAIL', 'Cannot convert cache value'));

    try {
      const payload = JSON.stringify(rawData.data);

      return ok(payload);
    } catch (error: unknown) {
      return err(new AppError('CONVERT_FAIL', `Error: ${String(error)}`));
    }
  }
}
