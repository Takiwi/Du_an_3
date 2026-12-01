import { HttpStatus } from '@nestjs/common';
import { ErrorDefinition } from '@packages/api-docs';

// ==========================================
// 1. DOMAIN LAYER ERRORS
// ==========================================
export const DomainErrorCode = {
  // User Profile
  INVALID_UUID: 'INVALID_UUID',
  INVALID_PASSWORD: 'INVALID_PASSWORD',
  PASSWORD_FORMAT: 'PASSWORD_FORMAT',
  USERNAME_INVALID_LENGTH: 'USERNAME_INVALID_LENGTH',
  USERNAME_INVALID_CHARS: 'USERNAME_INVALID_CHARS',
  USERNAME_RESERVED: 'USERNAME_RESERVED',
  USERNAME_CHANGE_COOLDOWN: 'USERNAME_CHANGE_COOLDOWN',
  INVALID_TOKEN: 'INVALID_TOKEN',
  TOKEN_USED_DETECTED: 'TOKEN_USED_DETECTED',

  // Comment
  INVALID_CONTENT: 'INVALID_CONTENT',
  CONTENT_TOO_LONG: 'CONTENT_TOO_LONG',
  INVALID_STATUS: 'INVALID_STATUS',
  INVALID_EDIT_AT: 'INVALID_EDIT_AT',
  MISSING_PARENT_ID: 'MISSING_PARENT_ID',
  INVALID_COMMENT: 'INVALID_COMMENT',

  // Watch History
  INVALID_VIEWING_TIME: 'INVALID_VIEWING_TIME',
  INVALID_LAST_WATCH_AT: 'INVALID_LAST_WATCH_AT',
} as const;

// ==========================================
// 2. APPLICATION LAYER ERRORS
// ==========================================
export const ApplicationErrorCode = {
  // User Profile
  USER_NOT_FOUND: 'USER_NOT_FOUND',
  EMAIL_ALREADY_EXISTS: 'EMAIL_ALREADY_EXISTS',
  EMAIL_NOT_FOUND: 'EMAIL_NOT_FOUND',
  PASSWORD_DO_NOT_MATCH: 'PASSWORD_DO_NOT_MATCH',
  TOKEN_NOT_FOUND: 'TOKEN_NOT_FOUND',
  TOKEN_USED: 'TOKEN_USED',
  TOO_MANY_ATTEMPTS: 'TOO_MANY_ATTEMPTS',
  USER_BANNED: 'USER_BANNED',
  SAME_CURRENT_PASSWORD: 'SAME_CURRENT_PASSWORD',
  USERNAME_ALREADY_EXISTS: 'USERNAME_ALREADY_EXISTS',

  // Comment
  COMMENT_NOT_FOUND: 'COMMENT_NOT_FOUND',
  UNAUTHORIZED_USER: 'UNAUTHORIZED_USER',
  INVALID_LIMIT_REPLY: 'INVALID_LIMIT_REPLY',

  // Bookmark & Anime
  ANIME_NOT_FOUND: 'ANIME_NOT_FOUND',
  BOOKMARK_ALREADY_EXISTS: 'BOOKMARK_ALREADY_EXISTS',
  BOOKMARK_NOT_FOUND: 'BOOKMARK_NOT_FOUND',

  // Watch History & Episode
  WATCH_HISTORY_ALREADY_EXISTS: 'WATCH_HISTORY_ALREADY_EXISTS',
  WATCH_HISTORY_NOT_FOUND: 'WATCH_HISTORY_NOT_FOUND',
  EPISODE_NOT_FOUND: 'EPISODE_NOT_FOUND',
} as const;

// ==========================================
// 3. INFRASTRUCTURE LAYER ERRORS
// ==========================================
export const InfrastructureErrorCode = {
  INVALID_FILE_FORMAT: 'INVALID_FILE_FORMAT',
  INVALID_MEDIA_TYPE: 'INVALID_MEDIA_TYPE',
  INVALID_PURPOSE: 'INVALID_PURPOSE',
  MEDIA_ASSET_NOT_FOUND: 'MEDIA_ASSET_NOT_FOUND',
  UPLOAD_FAILED: 'UPLOAD_FAILED',
  MEDIA_SERVICE_UNAVAILABLE: 'MEDIA_SERVICE_UNAVAILABLE',
  ANIME_SERVICE_UNAVAILABLE: 'ANIME_SERVICE_UNAVAILABLE',
} as const;

// ==========================================
// 4. PRESENTATION LAYER ERRORS
// ==========================================
export const PresentationErrorCode = {
  HEADER_MISSING: 'HEADER_MISSING',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  VALIDATION_TOKEN_FALSE: 'VALIDATION_TOKEN_FALSE',
  CONVERT_FAIL: 'CONVERT_FAIL',
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
} as const;

export const ErrorCode = {
  ...DomainErrorCode,
  ...ApplicationErrorCode,
  ...InfrastructureErrorCode,
  ...PresentationErrorCode,
} as const;

export type ErrorKeys = keyof typeof ErrorCode;

export const ERROR_DEFINITIONS: Record<
  ErrorKeys,
  ErrorDefinition<ErrorKeys>
> = {
  // ------------------------------------------
  // Domain Errors - User Profile
  // ------------------------------------------
  INVALID_UUID: {
    code: ErrorCode.INVALID_UUID,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid identifier',
    description: 'The identifier has an invalid UUID format',
  },
  INVALID_PASSWORD: {
    code: ErrorCode.INVALID_PASSWORD,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid password',
    description: 'The password cannot be empty',
  },
  PASSWORD_FORMAT: {
    code: ErrorCode.PASSWORD_FORMAT,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid password format',
    description: 'The password does not meet the required format',
  },
  USERNAME_INVALID_LENGTH: {
    code: ErrorCode.USERNAME_INVALID_LENGTH,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid username length',
    description: 'The username must be between 3 and 30 characters long',
  },
  USERNAME_INVALID_CHARS: {
    code: ErrorCode.USERNAME_INVALID_CHARS,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid username format',
    description: 'The username contains invalid characters',
  },
  USERNAME_RESERVED: {
    code: ErrorCode.USERNAME_RESERVED,
    status: HttpStatus.BAD_REQUEST,
    message: 'Username is not available',
    description: 'The username is reserved',
  },
  USERNAME_CHANGE_COOLDOWN: {
    code: ErrorCode.USERNAME_CHANGE_COOLDOWN,
    status: HttpStatus.CONFLICT,
    message: 'Username cannot be changed yet',
    description: 'The username change cooldown has not expired',
  },
  TOKEN_USED_DETECTED: {
    code: ErrorCode.TOKEN_USED_DETECTED,
    status: HttpStatus.UNAUTHORIZED,
    message: 'Refresh token has already been used',
    description: 'The refresh token has already been used',
  },
  INVALID_TOKEN: {
    code: ErrorCode.INVALID_TOKEN,
    status: HttpStatus.UNAUTHORIZED,
    message: 'Invalid token',
    description: 'The token is invalid or expired',
  },

  // ------------------------------------------
  // Domain Errors - Comment
  // ------------------------------------------
  INVALID_CONTENT: {
    code: ErrorCode.INVALID_CONTENT,
    status: HttpStatus.BAD_REQUEST,
    message: 'Comment content cannot be empty',
    description: 'Comment content is empty or contains only whitespace',
  },
  CONTENT_TOO_LONG: {
    code: ErrorCode.CONTENT_TOO_LONG,
    status: HttpStatus.BAD_REQUEST,
    message: 'Comment content is too long',
    description: 'Comment content must not exceed 1000 characters',
  },
  INVALID_STATUS: {
    code: ErrorCode.INVALID_STATUS,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid comment status',
    description: 'Comment status must be one of PUBLISHED, BANNED, DELETED',
  },
  INVALID_EDIT_AT: {
    code: ErrorCode.INVALID_EDIT_AT,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid edit timestamp',
    description: 'Comment edit timestamp cannot be in the future',
  },
  MISSING_PARENT_ID: {
    code: ErrorCode.MISSING_PARENT_ID,
    status: HttpStatus.BAD_REQUEST,
    message: 'Missing parent comment ID',
    description: 'Parent comment ID is required when replying to a user',
  },
  INVALID_COMMENT: {
    code: ErrorCode.INVALID_COMMENT,
    status: HttpStatus.BAD_REQUEST,
    message: 'Cannot reply to comment',
    description: 'Cannot reply to a comment that is not in PUBLISHED status',
  },

  // ------------------------------------------
  // Domain Errors - Watch History
  // ------------------------------------------
  INVALID_VIEWING_TIME: {
    code: ErrorCode.INVALID_VIEWING_TIME,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid viewing time',
    description: 'Duration or progress seconds must be a non-negative integer',
  },
  INVALID_LAST_WATCH_AT: {
    code: ErrorCode.INVALID_LAST_WATCH_AT,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid last watch timestamp',
    description: 'Last watch time cannot be in the future',
  },

  // ------------------------------------------
  // Application Errors - User Profile
  // ------------------------------------------
  USER_NOT_FOUND: {
    code: ErrorCode.USER_NOT_FOUND,
    status: HttpStatus.NOT_FOUND,
    message: 'User not found',
    description: 'User profile does not exist',
  },
  EMAIL_ALREADY_EXISTS: {
    code: ErrorCode.EMAIL_ALREADY_EXISTS,
    status: HttpStatus.BAD_REQUEST,
    message: 'Email already exists',
    description: 'Email is already registered',
  },
  EMAIL_NOT_FOUND: {
    code: ErrorCode.EMAIL_NOT_FOUND,
    status: HttpStatus.NOT_FOUND,
    message: 'Email not found',
    description: 'User with specified email not found',
  },
  PASSWORD_DO_NOT_MATCH: {
    code: ErrorCode.PASSWORD_DO_NOT_MATCH,
    status: HttpStatus.UNAUTHORIZED,
    message: 'Incorrect password',
    description: 'Password does not match',
  },
  TOKEN_NOT_FOUND: {
    code: ErrorCode.TOKEN_NOT_FOUND,
    status: HttpStatus.UNAUTHORIZED,
    message: 'Token not found',
    description: 'Authentication token not found',
  },
  TOKEN_USED: {
    code: ErrorCode.TOKEN_USED,
    status: HttpStatus.UNAUTHORIZED,
    message: 'Token already used',
    description: 'Authentication token has already been consumed',
  },
  TOO_MANY_ATTEMPTS: {
    code: ErrorCode.TOO_MANY_ATTEMPTS,
    status: HttpStatus.TOO_MANY_REQUESTS,
    message: 'Too many requests',
    description: 'Rate limit exceeded, please try again later',
  },
  USER_BANNED: {
    code: ErrorCode.USER_BANNED,
    status: HttpStatus.FORBIDDEN,
    message: 'Account banned',
    description: 'This user account has been suspended or banned',
  },
  SAME_CURRENT_PASSWORD: {
    code: ErrorCode.SAME_CURRENT_PASSWORD,
    status: HttpStatus.BAD_REQUEST,
    message: 'Password was not changed',
    description: 'The new password must differ from the current password',
  },
  USERNAME_ALREADY_EXISTS: {
    code: ErrorCode.USERNAME_ALREADY_EXISTS,
    status: HttpStatus.BAD_REQUEST,
    message: 'Username already exists',
    description: 'The username is already taken by another user',
  },

  // ------------------------------------------
  // Application Errors - Comment
  // ------------------------------------------
  COMMENT_NOT_FOUND: {
    code: ErrorCode.COMMENT_NOT_FOUND,
    status: HttpStatus.NOT_FOUND,
    message: 'Comment not found',
    description: 'The requested comment does not exist',
  },
  UNAUTHORIZED_USER: {
    code: ErrorCode.UNAUTHORIZED_USER,
    status: HttpStatus.FORBIDDEN,
    message: 'Permission denied',
    description: 'You do not have permission to modify or delete this comment',
  },
  INVALID_LIMIT_REPLY: {
    code: ErrorCode.INVALID_LIMIT_REPLY,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid limit parameter',
    description: 'Limit must be a positive integer greater than 0',
  },
  ANIME_NOT_FOUND: {
    code: ErrorCode.ANIME_NOT_FOUND,
    status: HttpStatus.NOT_FOUND,
    message: 'Anime not found',
    description: 'The requested anime does not exist',
  },
  BOOKMARK_ALREADY_EXISTS: {
    code: ErrorCode.BOOKMARK_ALREADY_EXISTS,
    status: HttpStatus.CONFLICT,
    message: 'Bookmark already exists',
    description: 'This anime has already been bookmarked by the user',
  },
  BOOKMARK_NOT_FOUND: {
    code: ErrorCode.BOOKMARK_NOT_FOUND,
    status: HttpStatus.NOT_FOUND,
    message: 'Bookmark not found',
    description: 'The requested bookmark does not exist',
  },

  // ------------------------------------------
  // Application Errors - Watch History & Episode
  // ------------------------------------------
  WATCH_HISTORY_ALREADY_EXISTS: {
    code: ErrorCode.WATCH_HISTORY_ALREADY_EXISTS,
    status: HttpStatus.CONFLICT,
    message: 'Watch history already exists',
    description: 'Watch history for this episode already exists for the user',
  },
  WATCH_HISTORY_NOT_FOUND: {
    code: ErrorCode.WATCH_HISTORY_NOT_FOUND,
    status: HttpStatus.NOT_FOUND,
    message: 'Watch history not found',
    description: 'The requested watch history does not exist',
  },
  EPISODE_NOT_FOUND: {
    code: ErrorCode.EPISODE_NOT_FOUND,
    status: HttpStatus.NOT_FOUND,
    message: 'Episode not found',
    description: 'The requested episode does not exist',
  },

  // ------------------------------------------
  // Infrastructure Errors - Media Client
  // ------------------------------------------
  INVALID_FILE_FORMAT: {
    code: ErrorCode.INVALID_FILE_FORMAT,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid file format',
    description: 'The uploaded file format is not supported',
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
  MEDIA_ASSET_NOT_FOUND: {
    code: ErrorCode.MEDIA_ASSET_NOT_FOUND,
    status: HttpStatus.NOT_FOUND,
    message: 'Media asset not found',
    description: 'The requested media asset does not exist',
  },
  UPLOAD_FAILED: {
    code: ErrorCode.UPLOAD_FAILED,
    status: HttpStatus.BAD_REQUEST,
    message: 'Media upload failed',
    description: 'Failed to upload media file',
  },
  MEDIA_SERVICE_UNAVAILABLE: {
    code: ErrorCode.MEDIA_SERVICE_UNAVAILABLE,
    status: HttpStatus.SERVICE_UNAVAILABLE,
    message: 'Media service is currently unavailable',
    description: 'Cannot connect to media service',
  },
  ANIME_SERVICE_UNAVAILABLE: {
    code: ErrorCode.ANIME_SERVICE_UNAVAILABLE,
    status: HttpStatus.SERVICE_UNAVAILABLE,
    message: 'Anime service is currently unavailable',
    description: 'Cannot connect to anime service',
  },

  // ------------------------------------------
  // Presentation Errors
  // ------------------------------------------
  HEADER_MISSING: {
    code: ErrorCode.HEADER_MISSING,
    status: HttpStatus.UNAUTHORIZED,
    message: 'Authentication header missing',
    description: 'User ID or required headers are missing from request',
  },
  VALIDATION_ERROR: {
    code: ErrorCode.VALIDATION_ERROR,
    status: HttpStatus.BAD_REQUEST,
    message: 'Information verification false',
    description: 'Validation failed',
    isArray: true,
  },
  VALIDATION_TOKEN_FALSE: {
    code: ErrorCode.VALIDATION_TOKEN_FALSE,
    status: HttpStatus.UNAUTHORIZED,
    message: 'Validation false',
    description: 'Invalid or expired token',
  },
  CONVERT_FAIL: {
    code: ErrorCode.CONVERT_FAIL,
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    message: 'Failed to convert cache data',
    description: 'Failed to serialize or parse cached data',
  },
  INTERNAL_SERVER_ERROR: {
    code: ErrorCode.INTERNAL_SERVER_ERROR,
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    message: 'The service is experiencing an error; please try again later.',
    description: 'Internal server error',
  },
};
