import { ExecutionContext } from '@nestjs/common';
import { Request } from 'express';

export function getPrefixFromPath(path: string): string {
  const cleanPath = path.replace(/^\/api\/v\d+/, '');
  if (cleanPath.startsWith('/anime/search')) {
    return 'search';
  }
  return cleanPath.split('/')[1] ?? '';
}

export function getPrefix(ctx: ExecutionContext): string {
  const req = ctx.switchToHttp().getRequest<Request>();
  return getPrefixFromPath(req.path ?? req.url);
}
