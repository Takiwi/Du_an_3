import { PUBLIC_ROUTES } from '@contracts/publicRoutes.contract';
import { GatewayErrorCode } from '@errors/errorCode.contract';
import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
} from '@nestjs/common';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';
import { AppError } from '@packages/pattern';
import { Request } from 'express';
import { createRemoteJWKSet, jwtVerify } from 'jose';

function isRouteMatch(routePattern: string, targetPath: string): boolean {
  if (routePattern === targetPath) return true;
  const regexPattern =
    '^' + routePattern.replace(/:[a-zA-Z0-9_]+/g, '[^/]+') + '$';
  return new RegExp(regexPattern).test(targetPath);
}

@Injectable()
export class jwtGuard implements CanActivate {
  private readonly jwks = createRemoteJWKSet(new URL(process.env.JWKS_URL!));

  constructor(@Inject(LOGGER_TOKEN) private readonly logger: ILogger) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request>();

    if (req.method === 'OPTIONS') {
      return true;
    }

    delete req.headers['x-user-id'];
    delete req.headers['x-user-roles'];
    delete req.headers['x-user-permissions'];

    // Normalize path (strip /api/v1 prefix and trailing slashes)
    const rawPath = req.path.replace(/\/+$/, '') || '/';
    const mainPath = rawPath.replace(/^\/api\/v\d+/, '') || '/';

    const isPublic = PUBLIC_ROUTES.some(
      (r) => r.method === req.method && isRouteMatch(r.path, mainPath),
    );

    const accessToken = req.cookies['accessToken'];

    if (isPublic) {
      if (accessToken) {
        try {
          const { payload } = await jwtVerify(accessToken, this.jwks, {
            algorithms: ['RS256'],
            issuer: process.env.JWT_ISSUER,
            audience: process.env.JWT_AUDIENCE,
          });

          req.user = {
            id: String(payload.sub),
            roles: (payload['roles'] as string[]) ?? [],
            permissions: (payload['permissions'] as string[]) ?? [],
          };
        } catch {
          // Token is optional on public routes; ignore expired or invalid token
        }
      }
      return true;
    }

    // Protected route: check token
    if (!accessToken)
      throw new AppError('TOKEN_MISSING', 'Missing access token from cookies');

    try {
      const { payload } = await jwtVerify(accessToken, this.jwks, {
        algorithms: ['RS256'],
        issuer: process.env.JWT_ISSUER,
        audience: process.env.JWT_AUDIENCE,
      });

      // save user info into req
      req.user = {
        id: String(payload.sub),
        roles: (payload['roles'] as string[]) ?? [],
        permissions: (payload['permissions'] as string[]) ?? [],
      };

      return true;
    } catch (error) {
      this.logger.error(
        'Auth error',
        error instanceof Error ? error : new Error(String(error)),
      );
      throw new AppError(GatewayErrorCode.INVALID_TOKEN, 'Invalid token');
    }
  }
}
