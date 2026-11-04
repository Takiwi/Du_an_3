import { HttpStatus } from '@nestjs/common';
import { status } from '@grpc/grpc-js';
import { AppError } from '@packages/pattern';
import { decodeAppError, MediaErrorReason } from '@packages/grpc';
import { ErrorCode } from '@presentation/configs/error.config';

export interface GrpcMappedError {
  statusCode: number;
  code: string;
  message: string;
}

/**
 * Map reason string từ gRPC (MediaErrorReason) sang mã lỗi nội bộ của user-service (ErrorCode)
 */
export function mapMediaReasonToUserErrorCode(reason?: string): string {
  switch (reason) {
    case MediaErrorReason[
      MediaErrorReason.MEDIA_ERROR_REASON_INVALID_FILE_FORMAT
    ]:
    case 'MEDIA_ERROR_REASON_INVALID_FILE_FORMAT':
      return ErrorCode.INVALID_FILE_FORMAT;

    case MediaErrorReason[
      MediaErrorReason.MEDIA_ERROR_REASON_INVALID_MEDIA_TYPE
    ]:
    case 'MEDIA_ERROR_REASON_INVALID_MEDIA_TYPE':
      return ErrorCode.INVALID_MEDIA_TYPE;

    case MediaErrorReason[MediaErrorReason.MEDIA_ERROR_REASON_INVALID_PURPOSE]:
    case 'MEDIA_ERROR_REASON_INVALID_PURPOSE':
      return ErrorCode.INVALID_PURPOSE;

    case MediaErrorReason[MediaErrorReason.MEDIA_ERROR_REASON_ASSET_NOT_FOUND]:
    case 'MEDIA_ERROR_REASON_ASSET_NOT_FOUND':
      return ErrorCode.MEDIA_ASSET_NOT_FOUND;

    case MediaErrorReason[MediaErrorReason.MEDIA_ERROR_REASON_UPLOAD_FAILED]:
    case 'MEDIA_ERROR_REASON_UPLOAD_FAILED':
      return ErrorCode.UPLOAD_FAILED;

    default:
      return ErrorCode.INTERNAL_SERVER_ERROR;
  }
}

/**
 * Map mã lỗi gRPC (status code) sang mã HTTP thông thường (HttpStatus)
 */
export function mapGrpcStatusToHttpStatus(code?: number): number {
  switch (code) {
    case status.INVALID_ARGUMENT:
    case status.FAILED_PRECONDITION:
    case status.OUT_OF_RANGE:
      return HttpStatus.BAD_REQUEST;

    case status.UNAUTHENTICATED:
      return HttpStatus.UNAUTHORIZED;

    case status.PERMISSION_DENIED:
      return HttpStatus.FORBIDDEN;

    case status.NOT_FOUND:
      return HttpStatus.NOT_FOUND;

    case status.ALREADY_EXISTS:
    case status.ABORTED:
      return HttpStatus.CONFLICT;

    case status.RESOURCE_EXHAUSTED:
      return HttpStatus.TOO_MANY_REQUESTS;

    case status.UNIMPLEMENTED:
      return HttpStatus.NOT_IMPLEMENTED;

    case status.UNAVAILABLE:
      return HttpStatus.SERVICE_UNAVAILABLE;

    case status.DEADLINE_EXCEEDED:
      return HttpStatus.GATEWAY_TIMEOUT;

    case status.INTERNAL:
    case status.DATA_LOSS:
    case status.UNKNOWN:
    default:
      return HttpStatus.INTERNAL_SERVER_ERROR;
  }
}

/**
 * Xử lý và chuyển đổi toàn bộ ngoại lệ nhận được từ gRPC call (Client) sang AppError
 */
export function mapGrpcErrorToAppError(error: unknown): AppError {
  // 1. Nếu đã là AppError thì giữ nguyên
  if (error instanceof AppError) {
    return error;
  }

  // 2. Decode rich error details (google.rpc.ErrorInfo) từ gRPC metadata
  const richError = decodeAppError(error);
  if (richError) {
    const errorCode = mapMediaReasonToUserErrorCode(richError.reason);
    return new AppError(errorCode, richError.message, {
      grpcCode: richError.code,
      reason: richError.reason,
      domain: richError.domain,
    });
  }

  // 3. Xử lý lỗi timeout (RxJS timeout)
  const rawError = error as {
    name?: string;
    message?: string;
    code?: number;
    details?: string;
  };

  if (rawError?.name === 'TimeoutError') {
    return new AppError(
      ErrorCode.MEDIA_SERVICE_UNAVAILABLE,
      'Media service request timed out',
    );
  }

  // 4. Xử lý gRPC status thông thường (khi không có binary ErrorInfo)
  if (typeof rawError?.code === 'number') {
    if (rawError.code === status.UNAVAILABLE) {
      return new AppError(
        ErrorCode.MEDIA_SERVICE_UNAVAILABLE,
        'Media service is currently unavailable',
      );
    }

    if (rawError.code === status.DEADLINE_EXCEEDED) {
      return new AppError(
        ErrorCode.MEDIA_SERVICE_UNAVAILABLE,
        'Media service request timed out',
      );
    }

    if (rawError.code === status.NOT_FOUND) {
      return new AppError(
        ErrorCode.MEDIA_ASSET_NOT_FOUND,
        rawError.details || rawError.message || 'Media asset not found',
      );
    }

    if (rawError.code === status.INVALID_ARGUMENT) {
      return new AppError(
        ErrorCode.INVALID_FILE_FORMAT,
        rawError.details || rawError.message || 'Invalid request arguments',
      );
    }
  }

  // 5. Fallback các lỗi server / kết nối không xác định
  const fallbackMessage =
    rawError?.details || rawError?.message || 'Media service request failed';
  return new AppError(ErrorCode.INTERNAL_SERVER_ERROR, fallbackMessage);
}

/**
 * Map error gRPC sang định dạng chuẩn HTTP tương tự prismaError.mapper
 */
export function mapGrpcErrorToHttp(error: unknown): GrpcMappedError {
  const appError = mapGrpcErrorToAppError(error);
  const rawError = error as { code?: number };
  const statusCode = mapGrpcStatusToHttpStatus(rawError?.code);

  return {
    statusCode,
    code: appError.code,
    message: appError.internalMessage,
  };
}
