import { applyDecorators, SetMetadata } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';

export const STRICT_KEY = ' throttler:strict';

export const StrictThrottle = (limit: number, ttl = 60_000) =>
  applyDecorators(
    SetMetadata(STRICT_KEY, true),
    Throttle({ strict: { limit, ttl } }),
  );
