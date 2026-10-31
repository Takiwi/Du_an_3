import { All, Controller, Next, Req, Res } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { createProxyMiddleware, RequestHandler } from 'http-proxy-middleware';
import { getPrefixFromPath } from '../helpers/getPrefix.helper';
import { AppError } from '@packages/pattern';
import { GatewayErrorCode } from '../filters/errorCode.contract';
import { ROUTE_MAP } from 'src/contracts/routeMap.contract';

@Controller()
export class ProxyController {
  private readonly proxies = new Map<string, RequestHandler>();

  constructor() {
    for (const [prefix, target] of Object.entries(ROUTE_MAP)) {
      this.proxies.set(
        prefix,
        createProxyMiddleware({
          target,
          changeOrigin: true,
          proxyTimeout: 10_000,
          on: {
            proxyReq: (proxyReq, req) => {
              const requestId = req.headers['x-request-id'];
              if (requestId) {
                proxyReq.setHeader('x-request-id', requestId);
              }
            },
          },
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
    if (!proxy)
      throw new AppError(
        GatewayErrorCode.ROUTE_NOT_FOUND,
        `Route (${req.path})`,
      );
    return proxy(req, res, next);
  }
}
