import { All, Controller, Next, Req, Res } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { createProxyMiddleware, RequestHandler } from 'http-proxy-middleware';
import { getPrefixFromPath } from '../helpers/getPrefix.helper';
import { AppError } from '@packages/pattern';

const TARGETS: Record<string, string> = {
  auth: process.env.AUTH_SERVICE_URL ?? 'http://auth-service:3001',
  anime: process.env.ANIME_SERVICE_URL ?? 'http://anime-service:3002',
  stream: process.env.STREAM_SERVICE_URL ?? 'http://stream-service:3003',
};

@Controller()
export class ProxyController {
  private readonly proxies = new Map<string, RequestHandler>();

  constructor() {
    for (const [prefix, target] of Object.entries(TARGETS)) {
      this.proxies.set(
        prefix,
        createProxyMiddleware({
          target,
          changeOrigin: true,
          proxyTimeout: 10_000,
        }),
      );
    }
  }

  @All('*')
  forward(
    @Req() req: Request,
    @Res() res: Response,
    @Next() next: NextFunction,
  ) {
    const proxy = this.proxies.get(getPrefixFromPath(req.path));
    if (!proxy) throw new AppError('ROUTE_NOT_FOUND', `Route (${req.path})`);
    return proxy(req, res, next);
  }
}
