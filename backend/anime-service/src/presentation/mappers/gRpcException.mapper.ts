import { status } from '@grpc/grpc-js';
import { HttpStatus } from '@nestjs/common';
import { AppException } from '@packages/grpc';
import { AppError } from '@packages/pattern';
import { ERROR_DEFINITIONS, ErrorKeys } from '../configs/error.config';

const HTTP_TO_GRPC_STATUS: Record<number, status> = {
  [HttpStatus.BAD_REQUEST]: status.INVALID_ARGUMENT,
  [HttpStatus.UNAUTHORIZED]: status.UNAUTHENTICATED,
  [HttpStatus.FORBIDDEN]: status.PERMISSION_DENIED,
  [HttpStatus.NOT_FOUND]: status.NOT_FOUND,
  [HttpStatus.CONFLICT]: status.ALREADY_EXISTS,
  [HttpStatus.TOO_MANY_REQUESTS]: status.RESOURCE_EXHAUSTED,
  [HttpStatus.SERVICE_UNAVAILABLE]: status.UNAVAILABLE,
};

/**
 * Map AppError của anime-service sang AppException (gRPC)
 */
export function mapAnimeAppErrorToGrpc(error: AppError): AppException {
  const definition = ERROR_DEFINITIONS[error.code as ErrorKeys];
  const grpcCode = definition
    ? (HTTP_TO_GRPC_STATUS[definition.status] ?? status.INTERNAL)
    : status.INTERNAL;

  return new AppException({
    code: grpcCode,
    reason: error.code,
    domain: 'ANIME',
    message:
      error.internalMessage || definition?.message || 'Internal server error',
  });
}
