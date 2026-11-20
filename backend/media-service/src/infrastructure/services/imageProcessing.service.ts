import {
  type ImageVariantOutput,
  IImageProcessor,
} from '@application/ports/IImageProcessor.port';
import { Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import sharp from 'sharp';
import { InfrastructureErrorCode } from '../errors/infrastructure.error';

@Injectable()
export class ImageProcessor implements IImageProcessor {
  async validateWidthAndHeight(
    image: Buffer,
  ): Promise<Result<Buffer, AppError>> {
    try {
      const metadata = await sharp(image, {
        limitInputPixels: 40_000_000,
      }).metadata();

      if (!metadata.width || !metadata.height) {
        return err(
          new AppError(
            InfrastructureErrorCode.INVALID_IMAGE,
            "Images don't have width or height",
          ),
        );
      }

      if (metadata.width > 10000 || metadata.height > 10000) {
        return err(
          new AppError(
            InfrastructureErrorCode.INVALID_IMAGE,
            'Image dimensions too large',
          ),
        );
      }

      return ok(image);
    } catch {
      return err(
        new AppError(
          InfrastructureErrorCode.INVALID_IMAGE,
          'Failed to read image metadata',
        ),
      );
    }
  }

  async generateVariants(
    image: Buffer,
    purpose: string,
  ): Promise<Result<ImageVariantOutput[], AppError>> {
    const sizeConfig: Record<
      string,
      Array<{ name: string; width: number; height: number }>
    > = {
      POSTER: [
        { name: 'thumbnail', width: 300, height: 450 },
        { name: 'medium', width: 600, height: 900 },
        { name: 'large', width: 1000, height: 1500 },
      ],
      BANNER: [
        { name: 'thumbnail', width: 640, height: 360 },
        { name: 'medium', width: 1280, height: 720 },
        { name: 'large', width: 1920, height: 1080 },
      ],
      AVATAR: [
        { name: 'thumbnail', width: 150, height: 150 },
        { name: 'medium', width: 300, height: 300 },
      ],
      THUMBNAIL: [
        { name: 'thumbnail', width: 320, height: 180 },
        { name: 'medium', width: 640, height: 360 },
      ],
    };

    const sizes = sizeConfig[purpose] ?? [
      { name: 'thumbnail', width: 300, height: 300 },
      { name: 'medium', width: 600, height: 600 },
    ];

    try {
      const variants = await Promise.all(
        sizes.map(async ({ name, width, height }) => {
          const output = await sharp(image, {
            limitInputPixels: 40_000_000,
          })
            .rotate()
            .resize({
              width,
              height,
              fit: 'cover',
              position: 'centre',
              withoutEnlargement: true,
            })
            .webp({ quality: 80 })
            .toBuffer();

          return {
            name,
            buffer: output,
            contentType: 'image/webp',
            extension: '.webp',
          };
        }),
      );

      return ok(variants);
    } catch {
      return err(
        new AppError(
          InfrastructureErrorCode.IMAGE_PROCESSING_FAILED,
          'Failed to generate image variants',
        ),
      );
    }
  }
}
