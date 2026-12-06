import { HttpStatus } from '@nestjs/common';
import { ErrorDefinition } from '@packages/api-docs';

export const ApplicationErrorCode = {
  INVALID_PAGE: 'INVALID_PAGE',
  INVALID_LIMIT: 'INVALID_LIMIT',
  INVALID_RELEASE_YEAR: 'INVALID_RELEASE_YEAR',
} as const;

const PresentationErrorCode = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
} as const;

export const ErrorCode = {
  ...ApplicationErrorCode,
  ...PresentationErrorCode,
} as const;

export type ErrorKeys = keyof typeof ErrorCode;

export const ERROR_DEFINITIONS: Record<
  ErrorKeys,
  ErrorDefinition<ErrorKeys>
> = {
  INVALID_PAGE: {
    code: ErrorCode.INVALID_PAGE,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid page number',
    description: 'Page number must be a positive integer',
  },
  INVALID_LIMIT: {
    code: ErrorCode.INVALID_LIMIT,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid limit number',
    description: 'Limit number must be a positive integer',
  },
  INVALID_RELEASE_YEAR: {
    code: ErrorCode.INVALID_RELEASE_YEAR,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid release year',
    description:
      'Release year must be an integer greater than or equal to 1900',
  },
  VALIDATION_ERROR: {
    code: ErrorCode.VALIDATION_ERROR,
    status: HttpStatus.BAD_REQUEST,
    message: 'Validation failed',
    description: 'The request validation failed',
    isArray: true,
  },
  INTERNAL_SERVER_ERROR: {
    code: ErrorCode.INTERNAL_SERVER_ERROR,
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    message: 'The service is experiencing an error; please try again later.',
    description: 'Internal server error',
  },
};
