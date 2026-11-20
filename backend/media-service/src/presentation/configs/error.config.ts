import { HttpStatus } from '@nestjs/common';
import { ErrorDefinition } from '@packages/api-docs';
import { ApplicationErrorCode } from '@application/errors/application.error';
import { DomainErrorCode } from '@domain/errors/domain.error';
import { InfrastructureErrorCode } from '@infrastructure/errors/infrastructure.error';
import { PresentationErrorCode } from '../errors/presentation.error';

export const ErrorCode = {
  ...DomainErrorCode,
  ...ApplicationErrorCode,
  ...InfrastructureErrorCode,
  ...PresentationErrorCode,
} as const;

export type ErrorKeys = keyof typeof ErrorCode;

export function isErrorCode(code: string): code is ErrorKeys {
  return Object.keys(ErrorCode).includes(code);
}

export const ERROR_DEFINITIONS: Record<
  ErrorKeys,
  ErrorDefinition<ErrorKeys>
> = {
  INVALID_UUID: {
    code: ErrorCode.INVALID_UUID,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid identifier',
    description: 'The media asset identifier has an invalid UUID format',
  },
  INVALID_MEDIA_TYPE: {
    code: ErrorCode.INVALID_MEDIA_TYPE,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid media type',
    description: 'The media type is not supported',
  },
  INVALID_PURPOSE: {
    code: ErrorCode.INVALID_PURPOSE,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid media purpose',
    description: 'The media purpose is not supported',
  },
  INVALID_STATUS: {
    code: ErrorCode.INVALID_STATUS,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid media status',
    description: 'The media status is not supported',
  },
  INVALID_FILE_FORMAT: {
    code: ErrorCode.INVALID_FILE_FORMAT,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid file format',
    description:
      'The uploaded file format is not supported for this media type',
  },
  MEDIA_ASSET_ALREADY_EXISTS: {
    code: ErrorCode.MEDIA_ASSET_ALREADY_EXISTS,
    status: HttpStatus.CONFLICT,
    message: 'Media asset already exists',
    description: 'A media asset with the specified object key already exists',
  },
  MEDIA_ASSET_NOT_FOUND: {
    code: ErrorCode.MEDIA_ASSET_NOT_FOUND,
    status: HttpStatus.NOT_FOUND,
    message: 'Media asset not found',
    description: 'The requested media asset does not exist',
  },
  INVALID_FILE_TYPE: {
    code: ErrorCode.INVALID_FILE_TYPE,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid file type',
    description: 'The uploaded file type is not supported or does not match',
  },
  DATA_ALREADY_EXISTS: {
    code: ErrorCode.DATA_ALREADY_EXISTS,
    status: HttpStatus.CONFLICT,
    message: 'Data already exists',
    description: 'The data conflicts with an existing record',
  },
  RECORD_NOT_FOUND: {
    code: ErrorCode.RECORD_NOT_FOUND,
    status: HttpStatus.NOT_FOUND,
    message: 'Record not found',
    description: 'The requested record does not exist',
  },
  INVALID_REFERENCE: {
    code: ErrorCode.INVALID_REFERENCE,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid reference',
    description: 'A referenced record does not exist',
  },
  UNDEFINED_ERROR: {
    code: ErrorCode.UNDEFINED_ERROR,
    status: HttpStatus.BAD_REQUEST,
    message: 'Data operation failed',
    description: 'The data operation could not be completed',
  },
  INVALID_QUERY: {
    code: ErrorCode.INVALID_QUERY,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid data query',
    description: 'The data query is invalid',
  },
  CONNECTION_ERROR: {
    code: ErrorCode.CONNECTION_ERROR,
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    message: 'Database connection failed',
    description: 'The service could not connect to the database',
  },
  DATABASE_ERROR: {
    code: ErrorCode.DATABASE_ERROR,
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    message: 'A database error occurred',
    description: 'The database operation could not be completed',
  },
  OBJECT_NOT_FOUND: {
    code: ErrorCode.OBJECT_NOT_FOUND,
    status: HttpStatus.NOT_FOUND,
    message: 'S3 object not found',
    description: 'The requested object was not found in S3 storage',
  },
  UPLOAD_FAILED: {
    code: ErrorCode.UPLOAD_FAILED,
    status: HttpStatus.BAD_REQUEST,
    message: 'Upload failed',
    description:
      'The upload event is missing required information or processing failed',
  },
  INVALID_IMAGE: {
    code: ErrorCode.INVALID_IMAGE,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid image',
    description:
      'The image has invalid dimensions, missing metadata, or exceeds size limits',
  },
  IMAGE_PROCESSING_FAILED: {
    code: ErrorCode.IMAGE_PROCESSING_FAILED,
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    message: 'Image processing failed',
    description: 'Failed to generate image variants or process the image',
  },
  CONVERT_FAIL: {
    code: ErrorCode.CONVERT_FAIL,
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    message: 'Failed to convert media event',
    description: 'The media could not be converted to an event payload',
  },
  VALIDATION_ERROR: {
    code: ErrorCode.VALIDATION_ERROR,
    status: HttpStatus.BAD_REQUEST,
    message: 'Validation failed',
    description: 'The request validation failed',
    isArray: true,
  },
  VALIDATION_TOKEN_FALSE: {
    code: ErrorCode.VALIDATION_TOKEN_FALSE,
    status: HttpStatus.BAD_REQUEST,
    message: 'Validation failed',
    description: 'The request validation failed',
  },
  NOT_FOUND: {
    code: ErrorCode.NOT_FOUND,
    status: HttpStatus.NOT_FOUND,
    message: 'Not found error',
    description: 'The requested resource does not exist',
  },
  INTERNAL_SERVER_ERROR: {
    code: ErrorCode.INTERNAL_SERVER_ERROR,
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    message: 'An unexpected error occurred. Please try again later.',
    description: 'Internal server error',
  },
};
