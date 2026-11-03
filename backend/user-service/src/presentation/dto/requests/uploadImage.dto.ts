import { UploadImageInput } from '@application/useCases/uploadImage/uploadImage.contract';

export class UploadImageDto implements UploadImageInput {
  purpose: string;
  contentType: string;

  constructor(purpose: string, contentType: string) {
    this.purpose = purpose;
    this.contentType = contentType;
  }
}
