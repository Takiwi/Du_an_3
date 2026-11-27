import { status } from '@grpc/grpc-js';
import { decodeAppError } from '@packages/grpc';
import { AppError } from '@packages/pattern';
import { ErrorCode } from '@presentation/configs/error.config';

/**
 * Map reason string từ gRPC (Anime) sang mã lỗi nội bộ của user-service (ErrorCode)
 */
export function mapAnimeReasonToUserErrorCode(reason?: string): string {
  switch (reason) {
    case 'ANIME_NOT_FOUND':
      return ErrorCode.ANIME_NOT_FOUND;
    case 'EPISODE_NOT_FOUND':
      return ErrorCode.EPISODE_NOT_FOUND;
    default:
      return ErrorCode.INTERNAL_SERVER_ERROR;
  }
}

/**
 * Xử lý lỗi gRPC từ Anime Service sang AppError
 */
export function mapAnimeGrpcErrorToAppError(error: unknown): AppError {
  if (error instanceof AppError) {
    return error;
  }

  const richError = decodeAppError(error);
  if (richError) {
    const errorCode = mapAnimeReasonToUserErrorCode(richError.reason);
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
      ErrorCode.ANIME_SERVICE_UNAVAILABLE,
      'Anime service request timed out',
    );
  }

  if (rawError?.code === status.UNAVAILABLE) {
    return new AppError(
      ErrorCode.ANIME_SERVICE_UNAVAILABLE,
      'Anime service is currently unavailable',
    );
  }

  if (rawError?.code === status.NOT_FOUND) {
    return new AppError(
      ErrorCode.ANIME_NOT_FOUND,
      rawError.details || rawError.message || 'Anime not found',
    );
  }

  const fallbackMessage =
    rawError?.details || rawError?.message || 'Anime service request failed';
  return new AppError(ErrorCode.INTERNAL_SERVER_ERROR, fallbackMessage);
}
