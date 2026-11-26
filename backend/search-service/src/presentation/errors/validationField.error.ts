import { BadRequestException } from '@nestjs/common';
import { ValidationDetailDto } from '@packages/api-docs';

export const PresentationErrorCode = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
} as const;

export class ValidationFieldException extends BadRequestException {
  readonly code = PresentationErrorCode.VALIDATION_ERROR;

  constructor(
    message: string,
    public readonly details: ValidationDetailDto[],
  ) {
    super({ message, details });
  }
}
