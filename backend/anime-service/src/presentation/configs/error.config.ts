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
  // Domain errors
  INVALID_UUID: {
    code: ErrorCode.INVALID_UUID,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid identifier',
    description: 'The identifier has an invalid UUID format',
  },
  INVALID_STATUS: {
    code: ErrorCode.INVALID_STATUS,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid anime status',
    description: 'The status is not supported',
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
  INVALID_DESCRIPTION: {
    code: ErrorCode.INVALID_DESCRIPTION,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid description',
    description:
      'The description exceeds the allowed character limit (1000 characters)',
  },
  INVALID_NUMBER_IN_EPISODE: {
    code: ErrorCode.INVALID_NUMBER_IN_EPISODE,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid episode number',
    description: 'The episodeNumber must be a positive integer greater than 0',
  },
  INVALID_TOTAL_EPISODES: {
    code: ErrorCode.INVALID_TOTAL_EPISODES,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid total episodes',
    description: 'Total episodes must be a positive integer greater than 0',
  },
  INVALID_DURATION: {
    code: ErrorCode.INVALID_DURATION,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid duration',
    description: 'The duration must be a positive integer greater than 0',
  },
  INVALID_SCORE: {
    code: ErrorCode.INVALID_SCORE,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid rating score',
    description: 'Score must be between 0 and 10',
  },
  INVALID_COUNT: {
    code: ErrorCode.INVALID_COUNT,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid rating count',
    description: 'Rating count must be a non-negative integer',
  },

  // Application errors
  RATING_TWICE_TIME: {
    code: ErrorCode.RATING_TWICE_TIME,
    status: HttpStatus.CONFLICT,
    message: 'User already rated this anime',
    description: 'Each user can only rate an anime once (use PATCH to update)',
  },
  ANIME_RATING_NOT_FOUND: {
    code: ErrorCode.ANIME_RATING_NOT_FOUND,
    status: HttpStatus.NOT_FOUND,
    message: 'Anime rating not found',
    description: 'No existing rating found for this user and anime',
  },
  INVALID_PAGE: {
    code: ErrorCode.INVALID_PAGE,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid page number',
    description: 'Page number must be a non-negative integer',
  },
  INVALID_LIMIT: {
    code: ErrorCode.INVALID_LIMIT,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid limit number',
    description: 'Limit number must be a positive integer',
  },
  ANIME_NOT_FOUND: {
    code: ErrorCode.ANIME_NOT_FOUND,
    status: HttpStatus.NOT_FOUND,
    message: 'Anime not found',
    description: 'The requested anime was not found',
  },
  CATEGORY_NOT_FOUND: {
    code: ErrorCode.CATEGORY_NOT_FOUND,
    status: HttpStatus.NOT_FOUND,
    message: 'Category not found',
    description: 'The specified genre/category does not exist',
  },
  CATEGORY_ALREADY_EXISTS: {
    code: ErrorCode.CATEGORY_ALREADY_EXISTS,
    status: HttpStatus.CONFLICT,
    message: 'Category already exists',
    description: 'A category with this title already exists',
  },
  EPISODE_NOT_FOUND: {
    code: ErrorCode.EPISODE_NOT_FOUND,
    status: HttpStatus.NOT_FOUND,
    message: 'Episode not found',
    description: 'The requested episode was not found',
  },
  INVALID_EPISODE: {
    code: ErrorCode.INVALID_EPISODE,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid episode configuration',
    description:
      'The episode cannot be created (e.g. MOVIE anime only allows 1 episode)',
  },
  UPDATE_MOVIE_CONFLICT: {
    code: ErrorCode.UPDATE_MOVIE_CONFLICT,
    status: HttpStatus.CONFLICT,
    message: 'Movie episode update conflict',
    description:
      'Cannot update or assign another episode number for MOVIE type anime',
  },
  FRANCHISE_ALREADY_EXISTED: {
    code: ErrorCode.FRANCHISE_ALREADY_EXISTED,
    status: HttpStatus.CONFLICT,
    message: 'Franchise already exists',
    description: 'A franchise with this name already exists',
  },
  FRANCHISE_NOT_FOUND: {
    code: ErrorCode.FRANCHISE_NOT_FOUND,
    status: HttpStatus.NOT_FOUND,
    message: 'Franchise not found',
    description: 'The requested franchise was not found',
  },
  INVALID_ANIME_ID_LIST: {
    code: ErrorCode.INVALID_ANIME_ID_LIST,
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid anime ID list',
    description: 'One or more anime IDs in the list do not exist',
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

  // Presentation / System errors
  CONVERT_FAIL: {
    code: ErrorCode.CONVERT_FAIL,
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    message: 'Failed to convert anime event',
    description:
      'The anime or episode could not be converted to an event payload',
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
