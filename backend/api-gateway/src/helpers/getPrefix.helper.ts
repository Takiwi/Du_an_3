import { ExecutionContext } from '@nestjs/common';
import { Request } from 'express';

export function getPrefixFromPath(path: string): string {
  return path.replace(/^\/api\/v\d+/, '').split('/')[1] ?? '';
}

export function getPrefix(ctx: ExecutionContext): string {
  const req = ctx.switchToHttp().getRequest<Request>();
  return getPrefixFromPath(req.path ?? req.url);
}
