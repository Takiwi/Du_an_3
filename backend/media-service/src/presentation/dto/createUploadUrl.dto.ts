import { CreateUploadUrlInput } from '@application/usecases/usecase.contract';
import { IsString } from 'class-validator';
export class CreateUploadUrlDto implements CreateUploadUrlInput {
  @IsString({ message: 'This must be a string' })
  contentType: string;

  @IsString({ message: 'This must be a string' })
  purpose: string;

  constructor(contentType: string, purpose: string) {
    this.contentType = contentType;
    this.purpose = purpose;
  }
}
