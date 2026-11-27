import { status } from '@grpc/grpc-js';
import {
  Catch,
  Inject,
  Injectable,
  Logger,
  Optional,
  RpcExceptionFilter,
} from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { AppException } from '@packages/grpc';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';
import { AppError } from '@packages/pattern';
import { Observable, throwError } from 'rxjs';
import { mapAnimeAppErrorToGrpc } from '../mappers/gRpcException.mapper';

@Injectable()
@Catch()
export class GRpcExceptionFilter implements RpcExceptionFilter<unknown> {
  private readonly defaultLogger = new Logger(GRpcExceptionFilter.name);

  constructor(
    @Optional()
    @Inject(LOGGER_TOKEN)
    private readonly logger?: ILogger,
  ) {}

  catch(exception: unknown): Observable<never> {
    if (exception instanceof AppException) {
      this.logError('AppException', exception.message, exception);
      return throwError(() => exception.getError());
    }

    if (exception instanceof AppError) {
      const appException = mapAnimeAppErrorToGrpc(exception);
      this.logError(
        `AppError [${exception.code}]`,
        exception.internalMessage,
        exception,
      );
      return throwError(() => appException.getError());
    }

    if (exception instanceof RpcException) {
      const error = exception.getError();
      this.logError('RpcException', exception.message, exception);

      if (typeof error === 'object' && error !== null) {
        return throwError(() => error);
      }

      return throwError(() => ({
        code: status.INTERNAL,
        message: String(error),
      }));
    }

    const error =
      exception instanceof Error ? exception : new Error(String(exception));
    this.logError('UnhandledException', error.message, error);

    const fallbackException = new AppException({
      code: status.INTERNAL,
      reason: 'INTERNAL_SERVER_ERROR',
      domain: 'ANIME',
      message: 'Internal server error',
    });

    return throwError(() => fallbackException.getError());
  }

  private logError(type: string, message: string, error: unknown) {
    const logMsg = `[gRPC Exception] ${type}: ${message}`;
    if (this.logger) {
      this.logger.error(logMsg, error instanceof Error ? error : undefined);
    } else {
      this.defaultLogger.error(
        logMsg,
        error instanceof Error ? error.stack : undefined,
      );
    }
  }
}
