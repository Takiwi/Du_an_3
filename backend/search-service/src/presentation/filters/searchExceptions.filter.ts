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
import {
  ApiErrorResponseDto,
  ValidationErrorResponseDto,
} from '@packages/api-docs';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';
import { AppError } from '@packages/pattern';
import { ERROR_DEFINITIONS } from '../configs/error.config';
import { ValidationFieldException } from '../errors/validationField.error';

@Injectable()
@Catch()
export class SearchExceptionFilter implements ExceptionFilter {
  constructor(
    private readonly clsService: ClsService,
    @Inject(LOGGER_TOKEN) private readonly logger: ILogger,
  ) {}

  catch(exception: unknown, host: ArgumentsHost) {
    if (host.getType() !== 'http') {
      throw exception;
    }

    const response = host.switchToHttp().getResponse<Response>();
    const request = host.switchToHttp().getRequest<Request>();
    const requestId = this.clsService.get('requestId') ?? '';
    const timestamp = new Date().toISOString();

    if (exception instanceof AppError) {
      const code = exception.code as keyof typeof ERROR_DEFINITIONS;
      const definition = ERROR_DEFINITIONS[code];
      const status = definition?.status ?? 400;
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

    if (exception instanceof ValidationFieldException) {
      const status = exception.getStatus();
      const result = new ValidationErrorResponseDto(
        exception.code,
        exception.message,
        { requestId, timestamp },
        exception.details,
      );

      this.logger.error(
        `[${request.method}] ${request.url} - ${exception.message}`,
      );

      return response.status(status).json(result);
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
            'Not found error',
            { requestId, timestamp },
            true,
          ),
        );
    }

    this.logger.error(`[${request.method}] ${request.url}`, exception as Error);

    return response
      .status(500)
      .json(
        new ApiErrorResponseDto(
          'INTERNAL_SERVER_ERROR',
          'An unexpected error occurred. Please try again later.',
          { requestId, timestamp },
          false,
        ),
      );
  }
}
