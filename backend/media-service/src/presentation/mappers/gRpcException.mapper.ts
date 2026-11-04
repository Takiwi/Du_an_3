import { status } from '@grpc/grpc-js';
import { AppException, MediaErrorReason } from '@packages/grpc';
import { AppError } from '@packages/pattern';
import { DomainErrorCode } from '@domain/errors/domain.error';
import { ApplicationErrorCode } from '@application/errors/application.error';
import { InfrastructureErrorCode } from '@infrastructure/errors/infrastructure.error';

export function mapMediaAppErrorToGrpc(error: AppError): AppException {
  switch (error.code) {
    case DomainErrorCode.INVALID_FILE_FORMAT:
      return new AppException({
        code: status.INVALID_ARGUMENT,
        reason:
          MediaErrorReason[
            MediaErrorReason.MEDIA_ERROR_REASON_INVALID_FILE_FORMAT
          ],
        domain: 'media.service',
        message: error.internalMessage,
      });

    case DomainErrorCode.INVALID_MEDIA_TYPE:
      return new AppException({
        code: status.INVALID_ARGUMENT,
        reason:
          MediaErrorReason[
            MediaErrorReason.MEDIA_ERROR_REASON_INVALID_MEDIA_TYPE
          ],
        domain: 'media.service',
        message: error.internalMessage,
      });

    case DomainErrorCode.INVALID_PURPOSE:
      return new AppException({
        code: status.INVALID_ARGUMENT,
        reason:
          MediaErrorReason[MediaErrorReason.MEDIA_ERROR_REASON_INVALID_PURPOSE],
        domain: 'media.service',
        message: error.internalMessage,
      });

    case ApplicationErrorCode.MEDIA_ASSET_NOT_FOUND:
      return new AppException({
        code: status.NOT_FOUND,
        reason:
          MediaErrorReason[MediaErrorReason.MEDIA_ERROR_REASON_ASSET_NOT_FOUND],
        domain: 'media.service',
        message: error.internalMessage,
      });

    case InfrastructureErrorCode.UPLOAD_FAILED:
      return new AppException({
        code: status.INTERNAL,
        reason:
          MediaErrorReason[MediaErrorReason.MEDIA_ERROR_REASON_UPLOAD_FAILED],
        domain: 'media.service',
        message: error.internalMessage,
      });

    default:
      return new AppException({
        code: status.INTERNAL,
        reason:
          MediaErrorReason[MediaErrorReason.MEDIA_ERROR_REASON_UNSPECIFIED],
        domain: 'media.service',
        message: error.internalMessage || 'Internal server error',
      });
  }
}
