import { UploadImageInput } from '@application/useCases/uploadImage/uploadImage.contract';
import { IsString } from 'class-validator';

export class UploadImageDto implements UploadImageInput {
  @IsString({ message: 'This is must a string' })
  purpose: string;

  @IsString({ message: 'This is must a string' })
  mediaType: string;

  @IsString({ message: 'This is must a string' })
  mimeType: string;

  constructor(purpose: string, mediaType: string, mimeType: string) {
    this.purpose = purpose;
    this.mediaType = mediaType;
    this.mimeType = mimeType;
  }
}
