import { HttpStatus } from '@nestjs/common';
import { ErrorDefinition } from '@packages/api-docs';

export const ErrorCode = {
  ROUTE_NOT_FOUND: 'ROUTE_NOT_FOUND',
  TOO_MANY_REQUESTS: 'TOO_MANY_REQUESTS',
  NOT_FOUND: 'NOT_FOUND',
  BAD_GATEWAY: 'BAD_GATEWAY',
  GATEWAY_TIMEOUT: 'GATEWAY_TIMEOUT',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
  INVALID_TOKEN: 'INVALID_TOKEN',
  TOKEN_MISSING: 'TOKEN_MISSING',
  USER_BANNED: 'USER_BANNED',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
} as const;

export const GatewayErrorCode = ErrorCode;

export type ErrorKeys = keyof typeof ErrorCode;

export function isErrorCode(code: string): code is ErrorKeys {
  return Object.keys(ErrorCode).includes(code);
}

export const ERROR_DEFINITIONS: Record<
  ErrorKeys,
  ErrorDefinition<ErrorKeys>
> = {
  ROUTE_NOT_FOUND: {
    code: ErrorCode.ROUTE_NOT_FOUND,
    status: HttpStatus.NOT_FOUND,
    message: 'Route not found',
    description:
      'The requested gateway route does not exist or has no target service',
  },
  TOO_MANY_REQUESTS: {
    code: ErrorCode.TOO_MANY_REQUESTS,
    status: HttpStatus.TOO_MANY_REQUESTS,
    message: 'You have exceeded the request limit. Please try again later.',
    description: 'The client has exceeded the request rate limit',
  },
  NOT_FOUND: {
    code: ErrorCode.NOT_FOUND,
    status: HttpStatus.NOT_FOUND,
    message: 'Not found error',
    description: 'The requested resource does not exist',
  },
  BAD_GATEWAY: {
    code: ErrorCode.BAD_GATEWAY,
    status: HttpStatus.BAD_GATEWAY,
    message: 'Bad gateway. Upstream service failed to respond.',
    description:
      'The gateway received an invalid response from the upstream service',
  },
  GATEWAY_TIMEOUT: {
    code: ErrorCode.GATEWAY_TIMEOUT,
    status: HttpStatus.GATEWAY_TIMEOUT,
    message: 'Gateway timeout. Upstream service took too long to respond.',
    description:
      'The upstream service did not respond within the timeout period',
  },
  SERVICE_UNAVAILABLE: {
    code: ErrorCode.SERVICE_UNAVAILABLE,
    status: HttpStatus.SERVICE_UNAVAILABLE,
    message: 'Service temporarily unavailable',
    description: 'The target service is temporarily unavailable',
  },
  INVALID_TOKEN: {
    code: ErrorCode.INVALID_TOKEN,
    status: HttpStatus.UNAUTHORIZED,
    message: 'Invalid or expired token',
    description: 'The authentication token provided is invalid or has expired',
  },
  TOKEN_MISSING: {
    code: ErrorCode.TOKEN_MISSING,
    status: HttpStatus.UNAUTHORIZED,
    message: 'Missing access token from cookies',
    description: 'Access token cookie is missing or expired',
  },
  USER_BANNED: {
    code: ErrorCode.USER_BANNED,
    status: HttpStatus.FORBIDDEN,
    message: 'Account has been banned',
    description: 'The user account has been locked or banned',
  },
  UNAUTHORIZED: {
    code: ErrorCode.UNAUTHORIZED,
    status: HttpStatus.UNAUTHORIZED,
    message: 'Authentication is required to access this resource',
    description: 'Unauthorized access',
  },
  FORBIDDEN: {
    code: ErrorCode.FORBIDDEN,
    status: HttpStatus.FORBIDDEN,
    message: 'Access denied',
    description: 'You do not have permission to access this resource',
  },
  INTERNAL_SERVER_ERROR: {
    code: ErrorCode.INTERNAL_SERVER_ERROR,
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    message: 'An unexpected error occurred. Please try again later.',
    description: 'Internal server error',
  },
};
