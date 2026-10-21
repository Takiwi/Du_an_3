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
import { ValidationFieldException } from '../errors/validationField.error';
import {
  ApiErrorResponseDto,
  ValidationErrorResponseDto,
} from '@packages/api-docs';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';
import {
  ERROR_DEFINITIONS,
  ErrorCode,
  isErrorCode,
} from '../configs/error.config';
import { Prisma } from '@generated/prisma/client';

@Injectable()
@Catch()
export class MediaExceptionFilter implements ExceptionFilter {
  constructor(
    private readonly clsService: ClsService,
    @Inject(LOGGER_TOKEN) private readonly logger: ILogger,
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

    if (exception instanceof ValidationFieldException) {
      const status = exception.getStatus();
      const detailsError = exception.details;

      const result = new ValidationErrorResponseDto(
        exception.code,
        exception.message,
        { requestId: requestId, timestamp: timestamp },
        detailsError,
      );

      this.logger.error(
        `[${request.method}] ${request.url} - ${exception.message}`,
      );

      return response.status(status).json(result);
    }

    // Prisma error
    if (
      exception instanceof Prisma.PrismaClientInitializationError ||
      exception instanceof Prisma.PrismaClientKnownRequestError ||
      exception instanceof Prisma.PrismaClientRustPanicError ||
      exception instanceof Prisma.PrismaClientUnknownRequestError ||
      exception instanceof Prisma.PrismaClientValidationError
    ) {
      this.logger.error(exception.message, exception);

      const definition = ERROR_DEFINITIONS[ErrorCode.INTERNAL_SERVER_ERROR];

      return response
        .status(definition.status)
        .json(
          new ApiErrorResponseDto(
            ErrorCode.INTERNAL_SERVER_ERROR,
            definition.message,
            { requestId: requestId, timestamp: timestamp },
          ),
        );
    }

    if (exception instanceof NotFoundException) {
      this.logger.error(
        `[${request.method}] ${request.url} - ${exception.message}`,
      );

      return response
        .status(404)
        .json(
          new ApiErrorResponseDto(
            ErrorCode.NOT_FOUND,
            ERROR_DEFINITIONS[ErrorCode.NOT_FOUND].message,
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
