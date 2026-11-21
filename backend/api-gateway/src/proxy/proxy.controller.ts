import { All, Controller, Next, Req, Res, UseGuards } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { createProxyMiddleware, RequestHandler } from 'http-proxy-middleware';
import { getPrefixFromPath } from '../helpers/getPrefix.helper';
import { AppError } from '@packages/pattern';
import { ROUTE_MAP } from 'src/contracts/routeMap.contract';
import { GatewayErrorCode } from '@errors/errorCode.contract';
import { jwtGuard } from '@guards/jwt.guard';
import { randomUUID } from 'crypto';

@Controller()
@UseGuards(jwtGuard)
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
              const requestId =
                (req.headers['x-request-id'] as string) || randomUUID();
              proxyReq.setHeader('x-request-id', requestId);

              const user = req.user;
              if (user) {
                proxyReq.setHeader('x-user-id', user.id);
                proxyReq.setHeader('x-user-roles', user.roles);
                proxyReq.setHeader('x-user-permissions', user.permissions);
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
