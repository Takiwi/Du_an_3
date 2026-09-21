import { HttpStatus } from '@nestjs/common';
import { ErrorDefinition } from '@packages/api-docs';
import { ApplicationErrorCode } from '@application/errors/application.error';
import { DomainErrorCode } from '@domain/errors/domain.error';

const PresentationErrorCode = {
  CONVERT_FAIL: 'CONVERT_FAIL',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
} as const;

export const ErrorCode = {
  ...DomainErrorCode,
  ...ApplicationErrorCode,
  ...PresentationErrorCode,
} as const;

export type ErrorKeys = keyof typeof ErrorCode;

export const ERROR_DEFINITIONS: Record<
  ErrorKeys,
  ErrorDefinition<ErrorKeys>
> = {
  INVALID_UUID: {
    code: ErrorCode.INVALID_UUID,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid identifier',
    description: 'The anime identifier has an invalid UUID format',
  },
  INVALID_STATUS: {
    code: ErrorCode.INVALID_STATUS,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid anime status',
    description: 'The anime status is not supported',
  },
  INVALID_TYPE: {
    code: ErrorCode.INVALID_TYPE,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid anime type',
    description: 'The anime type is not supported',
  },
  INVALID_RELATION_TYPE: {
    code: ErrorCode.INVALID_RELATION_TYPE,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid relation type',
    description: 'The anime relation type is not supported',
  },
  INVALID_SEASON: {
    code: ErrorCode.INVALID_SEASON,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid season',
    description: 'The anime season is not supported',
  },
  INVALID_RELEASE_DATE: {
    code: ErrorCode.INVALID_RELEASE_DATE,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid release date',
    description: 'The release date does not match the anime season',
  },
  CANNOT_RELATE_TO_SELF: {
    code: ErrorCode.CANNOT_RELATE_TO_SELF,
    status: HttpStatus.BAD_REQUEST,
    message: 'Anime cannot relate to itself',
    description: 'The source and target anime must be different',
  },
  ANIME_NOT_FOUND: {
    code: ErrorCode.ANIME_NOT_FOUND,
    status: HttpStatus.NOT_FOUND,
    message: 'Anime not found',
    description: 'One or both anime in the relation do not exist',
  },
  RELATION_ALREADY_EXISTS_BETWEEN_PAIR: {
    code: ErrorCode.RELATION_ALREADY_EXISTS_BETWEEN_PAIR,
    status: HttpStatus.CONFLICT,
    message: 'Anime relation already exists',
    description: 'A relation already exists between the anime pair',
  },
  RELATION_WOULD_CREATE_CYCLE: {
    code: ErrorCode.RELATION_WOULD_CREATE_CYCLE,
    status: HttpStatus.BAD_REQUEST,
    message: 'Anime relation would create a cycle',
    description: 'The relation would create a cycle in the anime graph',
  },
  CONVERT_FAIL: {
    code: ErrorCode.CONVERT_FAIL,
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    message: 'Failed to convert anime event',
    description: 'The anime could not be converted to an event payload',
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
