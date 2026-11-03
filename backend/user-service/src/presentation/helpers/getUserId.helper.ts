import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';

export const RequestHeader = createParamDecorator(
  (headerKey: string | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest<Request>();

    if (headerKey) {
      return request.headers[headerKey];
    }

    return request.headers;
  },
);
