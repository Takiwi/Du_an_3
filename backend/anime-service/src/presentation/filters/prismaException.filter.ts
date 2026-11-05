import { Prisma } from '@generated/prisma/client';
import { ClsService } from '@packages/request-context';
import { ApiErrorResponseDto } from '@packages/api-docs';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';
import { Catch, Inject, Injectable, ArgumentsHost } from '@nestjs/common';
import { Request, Response } from 'express';
import { ERROR_DEFINITIONS } from '../configs/error.config';
import { mapPrismaError } from '../../infrastructure/mappers/prismaError.mapper';
import { AnimeExceptionFilter } from './animeExceptions.filter';

@Injectable()
@Catch()
export class PrismaExceptionFilter extends AnimeExceptionFilter {
  constructor(clsService: ClsService, @Inject(LOGGER_TOKEN) logger: ILogger) {
    super(clsService, logger);
  }

  override catch(exception: unknown, host: ArgumentsHost) {
    if (!isPrismaException(exception)) {
      return super.catch(exception, host);
    }

    if (host.getType() !== 'http') {
      return super.catch(exception, host);
    }

    const response = host.switchToHttp().getResponse<Response>();
    const request = host.switchToHttp().getRequest<Request>();
    const requestId = this.clsService.get('requestId') ?? '';
    const mappedError = mapPrismaError(exception);
    const isServerError = mappedError.statusCode >= 500;
    const message = isServerError
      ? ERROR_DEFINITIONS.INTERNAL_SERVER_ERROR.message
      : mappedError.message;

    this.logger.error(
      `[${request.method}] ${request.url} - ${mappedError.code} - ${exception.message}`,
      exception,
    );

    return response.status(mappedError.statusCode).json(
      new ApiErrorResponseDto(
        mappedError.code,
        message,
        {
          requestId,
          timestamp: new Date().toISOString(),
        },
        !isServerError,
      ),
    );
  }
}

export function isPrismaException(
  exception: unknown,
): exception is
  | Prisma.PrismaClientInitializationError
  | Prisma.PrismaClientKnownRequestError
  | Prisma.PrismaClientRustPanicError
  | Prisma.PrismaClientUnknownRequestError
  | Prisma.PrismaClientValidationError {
  return (
    exception instanceof Prisma.PrismaClientInitializationError ||
    exception instanceof Prisma.PrismaClientKnownRequestError ||
    exception instanceof Prisma.PrismaClientRustPanicError ||
    exception instanceof Prisma.PrismaClientUnknownRequestError ||
    exception instanceof Prisma.PrismaClientValidationError
  );
}

