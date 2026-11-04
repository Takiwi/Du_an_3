import {
  Catch,
  Inject,
  Injectable,
  Logger,
  Optional,
  RpcExceptionFilter,
} from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { Observable, throwError } from 'rxjs';
import { status } from '@grpc/grpc-js';
import { AppError } from '@packages/pattern';
import { AppException, MediaErrorReason } from '@packages/grpc';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';
import { mapMediaAppErrorToGrpc } from '../mappers/gRpcException.mapper';

@Injectable()
@Catch()
export class GRpcExceptionFilter implements RpcExceptionFilter<any> {
  private readonly defaultLogger = new Logger(GRpcExceptionFilter.name);

  constructor(
    @Optional()
    @Inject(LOGGER_TOKEN)
    private readonly logger?: ILogger,
  ) {}

  catch(exception: unknown): Observable<any> {
    // 1. Trường hợp đã là AppException (có sẵn status code, ErrorInfo và binary metadata)
    if (exception instanceof AppException) {
      this.logError('AppException', exception.message, exception);
      return throwError(() => exception.getError());
    }

    // 2. Trường hợp là AppError (Domain / Application error từ Entity hoặc Use Case)
    if (exception instanceof AppError) {
      const appException = mapMediaAppErrorToGrpc(exception);
      this.logError(
        `AppError [${exception.code}]`,
        exception.internalMessage,
        exception,
      );
      return throwError(() => appException.getError());
    }

    // 3. Trường hợp là RpcException thông thường từ NestJS microservices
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

    // 4. Các ngoại lệ không mong muốn khác (Unhandled / System errors)
    const error =
      exception instanceof Error ? exception : new Error(String(exception));
    this.logError('UnhandledException', error.message, error);

    const fallbackException = new AppException({
      code: status.INTERNAL,
      reason: MediaErrorReason[MediaErrorReason.MEDIA_ERROR_REASON_UNSPECIFIED],
      domain: 'media.service',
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

// Export alias để tương thích nếu nơi khác import { GRpcException }
export { GRpcExceptionFilter as GRpcException };
