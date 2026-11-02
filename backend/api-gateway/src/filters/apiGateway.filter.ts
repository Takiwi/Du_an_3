import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ThrottlerException } from '@nestjs/throttler';
import { ApiErrorResponseDto } from '@packages/api-docs';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';
import { AppError } from '@packages/pattern';
import { Request, Response } from 'express';
import { ClsService } from '@packages/request-context';
import { ERROR_DEFINITIONS, ErrorCode } from '@errors/errorCode.contract';

@Injectable()
@Catch()
export class ApiGateWayFilter implements ExceptionFilter {
  constructor(
    private readonly clsService: ClsService,
    @Inject(LOGGER_TOKEN) private readonly logger: ILogger,
  ) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const request = host.switchToHttp().getRequest<Request>();
    const response = host.switchToHttp().getResponse<Response>();
    const timestamp = new Date().toISOString();
    const requestId = this.clsService.get('requestId') ?? '';

    if (exception instanceof ThrottlerException) {
      this.logger.warn(
        `[${request.method}] ${request.url} - ${ErrorCode.TOO_MANY_REQUESTS} - ${exception.message}`,
      );

      const definition = ERROR_DEFINITIONS[ErrorCode.TOO_MANY_REQUESTS];
      const result = new ApiErrorResponseDto(
        ErrorCode.TOO_MANY_REQUESTS,
        definition.message,
        {
          requestId,
          timestamp,
        },
        false,
      );

      return response.status(definition.status).json(result);
    }

    if (exception instanceof AppError) {
      const code = exception.code as keyof typeof ERROR_DEFINITIONS;
      const definition = ERROR_DEFINITIONS[code];
      const status = definition?.status ?? HttpStatus.BAD_REQUEST;
      const finalMessage = definition?.message ?? exception.message;

      const result = new ApiErrorResponseDto(exception.code, finalMessage, {
        requestId,
        timestamp,
      });

      this.logger.error(
        `[${request.method}] ${request.url} - ${exception.code} - ${exception.message}`,
      );

      return response.status(status).json(result);
    }

    if (exception instanceof NotFoundException) {
      this.logger.error(
        `[${request.method}] ${request.url} - ${exception.message}`,
      );

      return response.status(HttpStatus.NOT_FOUND).json(
        new ApiErrorResponseDto(
          ErrorCode.NOT_FOUND,
          ERROR_DEFINITIONS[ErrorCode.NOT_FOUND].message,
          {
            requestId,
            timestamp,
          },
          true,
        ),
      );
    }

    this.logger.error(`[${request.method}] ${request.url}`, exception as Error);

    return response.status(HttpStatus.INTERNAL_SERVER_ERROR).json(
      new ApiErrorResponseDto(
        ErrorCode.INTERNAL_SERVER_ERROR,
        ERROR_DEFINITIONS[ErrorCode.INTERNAL_SERVER_ERROR].message,
        {
          requestId,
          timestamp,
        },
        false,
      ),
    );
  }
}
