import { BadRequestException } from '@nestjs/common';
import { ValidationDetailDto } from '@packages/api-docs';
import { PresentationErrorCode } from './presentation.error';

export class ValidationFieldException extends BadRequestException {
  readonly code = PresentationErrorCode.VALIDATION_ERROR;

  constructor(
    message: string,
    public readonly details: ValidationDetailDto[],
  ) {
    super({ message, details });
  }
}
