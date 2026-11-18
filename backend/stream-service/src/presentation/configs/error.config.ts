import { InfrastructureErrorCode } from '@infrastructure/errors/infrastructure.error';
import { StreamErrorCode } from '@application/errors/stream.error';
import { HttpStatus } from '@nestjs/common';
import { ErrorDefinition } from '@packages/api-docs';

const PresentationErrorCode = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
} as const;

export const ErrorCode = {
  ...InfrastructureErrorCode,
  ...StreamErrorCode,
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
  OBJECT_NOT_FOUND: {
    code: ErrorCode.OBJECT_NOT_FOUND,
    status: HttpStatus.NOT_FOUND,
    message: 'Stream asset not found',
    description:
      'The requested streaming asset/master playlist was not found on S3',
  },
  NOT_FOUND_MEDIA_ASSET: {
    code: ErrorCode.NOT_FOUND_MEDIA_ASSET,
    status: HttpStatus.NOT_FOUND,
    message: 'Video resolution folder not found',
    description: 'Video resolution folder not found on disk',
  },
  NOT_FOUND_MASTER_FILE: {
    code: ErrorCode.NOT_FOUND_MASTER_FILE,
    status: HttpStatus.NOT_FOUND,
    message: 'Master.m3u8 not found',
    description: 'Master playlist file not found on disk',
  },
  NOT_FOUND_SEGMENT: {
    code: ErrorCode.NOT_FOUND_SEGMENT,
    status: HttpStatus.NOT_FOUND,
    message: 'Segment files not found',
    description: 'HLS segment files not found on disk',
  },
  NOT_FOUND_PLAYLIST: {
    code: ErrorCode.NOT_FOUND_PLAYLIST,
    status: HttpStatus.NOT_FOUND,
    message: 'Playlist files not found',
    description: 'HLS playlist files not found on disk',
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
