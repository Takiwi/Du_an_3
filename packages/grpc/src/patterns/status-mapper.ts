import { HttpStatus } from "@nestjs/common";
import { status } from "@grpc/grpc-js";

export interface GrpcMappedError {
  statusCode: number;
  code: string;
  message: string;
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
 * Lấy tên string của mã status gRPC (ví dụ 5 -> 'NOT_FOUND')
 */
export function getGrpcStatusName(code?: number): string {
  if (code === undefined) return "UNKNOWN";

  return (
    Object.entries(status).find(([, value]) => value === code)?.[0] ?? "UNKNOWN"
  );
}
