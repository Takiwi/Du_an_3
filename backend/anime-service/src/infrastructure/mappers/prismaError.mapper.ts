import { Prisma } from '@generated/prisma/client';

export type PrismaError = {
  statusCode: number;
  message: string;
  code: string;
};

export function mapPrismaError(error: unknown): PrismaError {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    const errorCode = error.code;
    const meta = error.meta;

    switch (errorCode) {
      case 'P2002': {
        return {
          statusCode: 409,
          message: error.message,
          code: `DATA_ALREADY_EXISTS`,
        };
      }

      case 'P2025': {
        const modelName =
          typeof meta?.modelName === 'string'
            ? meta.modelName.toUpperCase()
            : 'RECORD';

        return {
          statusCode: 404,
          message: error.message,
          code: `${modelName}_NOT_FOUND`,
        };
      }

      case 'P2003': {
        const rawFieldName =
          typeof meta?.field_name === 'string' ? meta.field_name : '';
        const fieldName =
          rawFieldName.split(' ')[0]?.split('_')[0]?.toUpperCase() ||
          'REFERENCE';

        return {
          statusCode: 400,
          message: error.message,
          code: `INVALID_${fieldName}`,
        };
      }

      default:
        return {
          statusCode: 400,
          message: `Data operation error [${errorCode}].`,
          code: `UNDEFINED_ERROR`,
        };
    }
  }

  if (error instanceof Prisma.PrismaClientValidationError) {
    return {
      statusCode: 400,
      message: error.message,
      code: 'INVALID_QUERY',
    };
  }

  if (error instanceof Prisma.PrismaClientInitializationError) {
    return {
      statusCode: 500,
      message: error.message,
      code: 'CONNECTION_ERROR',
    };
  }

  return {
    statusCode: 500,
    message:
      error instanceof Error
        ? error.message
        : 'An unexpected error occurred. Please try again later.',
    code: 'INTERNAL_SERVER_ERROR',
  };
}
