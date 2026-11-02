import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-jwt';
import { Request } from 'express';
import {
  type IJwtAuthentication,
  JWT_AUTHENTICATION_TOKEN,
  JwtPayload,
} from '@application/ports/IJwtAuthentication.port';
import { AppError } from '@packages/pattern';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';
import { REDIS_CLIENT } from '@packages/redis';
import Redis from 'ioredis';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    private readonly configService: ConfigService,
    @Inject(REDIS_CLIENT)
    private readonly redis: Redis,
    @Inject(JWT_AUTHENTICATION_TOKEN)
    private readonly jwtAuthentication: IJwtAuthentication,
    @Inject(LOGGER_TOKEN)
    private readonly logger: ILogger,
  ) {
    super({
      jwtFromRequest: (req: Request) => {
        return req.cookies?.accessToken ?? null;
      },
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('jwt.publicKey'),
      passReqToCallback: true,
    });
  }

  async validate(req: Request, payload: JwtPayload) {
    const accessToken = req.cookies?.accessToken;

    const { jti } = this.jwtAuthentication.getExpAndJti(accessToken);
    const key = `blacklist-access-token:${jti}`;
    const blacklist = await this.redis.get(key);

    if (blacklist) {
      this.logger.warn('Access token has already been used');
      throw new AppError('INVALID_TOKEN', 'Invalid token');
    }

    return {
      sub: payload.sub,
      roles: payload.roles,
      permissions: payload.permissions,
    };
  }
}
