import { Prisma } from '@generated/prisma/client';
import { InfrastructureErrorCode } from '@infrastructure/errors/infrastructure.error';

export type PrismaError = {
  statusCode: number;
  message: string;
  code: (typeof InfrastructureErrorCode)[keyof typeof InfrastructureErrorCode];
};

export function mapPrismaError(error: unknown): PrismaError {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    const errorCode = error.code;

    switch (errorCode) {
      case 'P2002': {
        return {
          statusCode: 409,
          message: error.message,
          code: InfrastructureErrorCode.DATA_ALREADY_EXISTS,
        };
      }

      case 'P2025': {
        return {
          statusCode: 404,
          message: error.message,
          code: InfrastructureErrorCode.RECORD_NOT_FOUND,
        };
      }

      case 'P2003': {
        return {
          statusCode: 400,
          message: error.message,
          code: InfrastructureErrorCode.INVALID_REFERENCE,
        };
      }

      default:
        return {
          statusCode: 400,
          message: `Data operation error [${errorCode}].`,
          code: InfrastructureErrorCode.UNDEFINED_ERROR,
        };
    }
  }

  if (error instanceof Prisma.PrismaClientValidationError) {
    return {
      statusCode: 400,
      message: error.message,
      code: InfrastructureErrorCode.INVALID_QUERY,
    };
  }

  if (error instanceof Prisma.PrismaClientInitializationError) {
    return {
      statusCode: 500,
      message: error.message,
      code: InfrastructureErrorCode.CONNECTION_ERROR,
    };
  }

  return {
    statusCode: 500,
    message:
      error instanceof Error
        ? error.message
        : 'An unexpected error occurred. Please try again later.',
    code: InfrastructureErrorCode.DATABASE_ERROR,
  };
}
