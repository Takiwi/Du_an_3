import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ClsService } from '@packages/request-context';
import { AppError } from '@packages/pattern';
import { ApiErrorResponseDto } from '@packages/api-docs';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';
import {
  ERROR_DEFINITIONS,
  ErrorCode,
  isErrorCode,
} from '../configs/error.config';

@Injectable()
@Catch()
export class StreamExceptionFilter implements ExceptionFilter {
  constructor(
    protected readonly clsService: ClsService,
    @Inject(LOGGER_TOKEN) protected readonly logger: ILogger,
  ) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    const request = host.switchToHttp().getRequest<Request>();
    const requestId = this.clsService.get('requestId') ?? '';
    const timestamp = new Date().toISOString();

    if (exception instanceof AppError) {
      const code = isErrorCode(exception.code)
        ? exception.code
        : ErrorCode.INTERNAL_SERVER_ERROR;
      const definition = ERROR_DEFINITIONS[code];

      const result = new ApiErrorResponseDto(code, definition.message, {
        requestId: requestId,
        timestamp: timestamp,
      });

      this.logger.error(
        `[${request.method}] ${request.url} - ${exception.code} - ${exception.message}`,
      );

      return response.status(definition.status).json(result);
    }

    if (exception instanceof NotFoundException) {
      this.logger.error(
        `[${request.method}] ${request.url} - ${exception.message}`,
      );

      return response
        .status(404)
        .json(
          new ApiErrorResponseDto(
            'NOT_FOUND',
            'Not found',
            { requestId: requestId, timestamp: timestamp },
            true,
          ),
        );
    }

    this.logger.error(`[${request.method}] ${request.url}`, exception as Error);

    return response
      .status(500)
      .json(
        new ApiErrorResponseDto(
          ErrorCode.INTERNAL_SERVER_ERROR,
          ERROR_DEFINITIONS[ErrorCode.INTERNAL_SERVER_ERROR].message,
          { requestId: requestId, timestamp: timestamp },
          false,
        ),
      );
  }
}
