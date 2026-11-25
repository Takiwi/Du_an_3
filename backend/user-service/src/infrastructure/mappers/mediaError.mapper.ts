import { status } from '@grpc/grpc-js';
import { decodeAppError, MediaErrorReason } from '@packages/grpc';
import { AppError } from '@packages/pattern';
import { ErrorCode } from '@presentation/configs/error.config';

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
 * Xử lý và chuyển đổi toàn bộ ngoại lệ nhận được từ Media gRPC client sang AppError
 */
export function mapMediaGrpcErrorToAppError(error: unknown): AppError {
  if (error instanceof AppError) {
    return error;
  }

  const richError = decodeAppError(error);
  if (richError) {
    const errorCode = mapMediaReasonToUserErrorCode(richError.reason);
    return new AppError(errorCode, richError.message, {
      grpcCode: richError.code,
      reason: richError.reason,
      domain: richError.domain,
    });
  }

  const rawError = error as {
    name?: string;
    message?: string;
    code?: number;
    details?: string;
  };

  if (
    rawError?.name === 'TimeoutError' ||
    rawError?.code === status.DEADLINE_EXCEEDED
  ) {
    return new AppError(
      ErrorCode.MEDIA_SERVICE_UNAVAILABLE,
      'Media service request timed out',
    );
  }

  if (rawError?.code === status.UNAVAILABLE) {
    return new AppError(
      ErrorCode.MEDIA_SERVICE_UNAVAILABLE,
      'Media service is currently unavailable',
    );
  }

  if (rawError?.code === status.NOT_FOUND) {
    return new AppError(
      ErrorCode.MEDIA_ASSET_NOT_FOUND,
      rawError.details || rawError.message || 'Media asset not found',
    );
  }

  if (rawError?.code === status.INVALID_ARGUMENT) {
    return new AppError(
      ErrorCode.INVALID_FILE_FORMAT,
      rawError.details || rawError.message || 'Invalid request arguments',
    );
  }

  const fallbackMessage =
    rawError?.details || rawError?.message || 'Media service request failed';
  return new AppError(ErrorCode.INTERNAL_SERVER_ERROR, fallbackMessage);
}
