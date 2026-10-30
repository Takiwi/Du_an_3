import { ExecutionContext, Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { getPrefix } from '../helpers/getPrefix.helper';

@Injectable()
export class PrefixThrottlerGuard extends ThrottlerGuard {
  protected generateKey(
    context: ExecutionContext,
    suffix: string,
    name: string,
  ): string {
    if (name === 'strict') {
      return `throttle:strict:${context.getClass().name}:${context.getHandler().name}:${suffix}`;
    }
    return `throttler:${name}:${getPrefix(context)}:${suffix}`;
  }
}
