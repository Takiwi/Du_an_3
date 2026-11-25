import { GrpcMappedError, mapGrpcStatusToHttpStatus } from '@packages/grpc';
import { AppError } from '@packages/pattern';
import { mapMediaGrpcErrorToAppError } from './mediaError.mapper';

export * from './mediaError.mapper';
export * from './animeError.mapper';
export type { GrpcMappedError } from '@packages/grpc';
export { mapGrpcStatusToHttpStatus } from '@packages/grpc';

/**
 * Alias cho Media gRPC mapper để đảm bảo tính tương thích ngược
 */
export const mapGrpcErrorToAppError = mapMediaGrpcErrorToAppError;

/**
 * Map error gRPC sang định dạng chuẩn HTTP tương tự prismaError.mapper
 */
export function mapGrpcErrorToHttp(error: unknown): GrpcMappedError {
  const appError =
    error instanceof AppError ? error : mapMediaGrpcErrorToAppError(error);
  const rawError = error as { code?: number };
  const statusCode = mapGrpcStatusToHttpStatus(rawError?.code);

  return {
    statusCode,
    code: appError.code,
    message: appError.internalMessage,
  };
}
