import { AppError } from '@packages/pattern';
import { Result } from 'neverthrow';

export interface ImageVariantOutput {
  name: string;
  buffer: Buffer;
  contentType: string;
  extension: string;
}

export const IMAGE_PROCESSOR = 'IImageProcessor';

export interface IImageProcessor {
  validateWidthAndHeight(image: Buffer): Promise<Result<Buffer, AppError>>;
  generateVariants(
    image: Buffer,
    purpose: string,
  ): Promise<Result<ImageVariantOutput[], AppError>>;
}
