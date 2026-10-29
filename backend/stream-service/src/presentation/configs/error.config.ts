import { InfrastructureErrorCode } from '@infrastructure/errors/infrastructure.error';
import { HttpStatus } from '@nestjs/common';
import { ErrorDefinition } from '@packages/api-docs';

const PresentationErrorCode = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
} as const;

export const ErrorCode = {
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
  INVALID_OBJECT_KEY: {
    code: ErrorCode.INVALID_OBJECT_KEY,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid video object key',
    description: 'The provided video object key format is invalid',
  },
  DOWNLOAD_FAILED: {
    code: ErrorCode.DOWNLOAD_FAILED,
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    message: 'Failed to download video from S3',
    description: 'The service could not download the video from S3 storage',
  },
  UPLOAD_FAILED: {
    code: ErrorCode.UPLOAD_FAILED,
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    message: 'Failed to upload HLS files to S3',
    description: 'The service could not upload the transcoded HLS files to S3',
  },
  VIDEO_NOT_FOUND: {
    code: ErrorCode.VIDEO_NOT_FOUND,
    status: HttpStatus.NOT_FOUND,
    message: 'No source video was found',
    description: 'The source video file was not found on disk',
  },
  INVALID_VIDEO: {
    code: ErrorCode.INVALID_VIDEO,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid video format or properties',
    description:
      'The video format, stream, or duration is invalid or unsupported',
  },
  VIDEO_METADATA_INVALID: {
    code: ErrorCode.VIDEO_METADATA_INVALID,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid video metadata',
    description: 'FFprobe returned invalid metadata schema for the video',
  },
  VIDEO_METADATA_FAILED: {
    code: ErrorCode.VIDEO_METADATA_FAILED,
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    message: 'Failed to extract video metadata',
    description: 'An error occurred while probing video metadata with ffprobe',
  },
  TRANSCODE_FAILED: {
    code: ErrorCode.TRANSCODE_FAILED,
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    message: 'Video transcoding failed',
    description: 'FFmpeg failed to transcode the video to HLS',
  },
  CONVERT_FAIL: {
    code: ErrorCode.CONVERT_FAIL,
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    message: 'Failed to convert stream event',
    description: 'The stream event could not be converted or validated',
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
