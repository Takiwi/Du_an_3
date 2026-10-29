import { CreateUploadUrlInput } from '@application/usecases/usecase.contract';
import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class CreateUploadUrlDto implements CreateUploadUrlInput {
  @ApiProperty({
    example: 'VIDEO',
    description: 'Media type (e.g. VIDEO, IMAGE)',
  })
  @IsString({ message: 'This must be a string' })
  contentType: string;

  @ApiProperty({
    example: 'EPISODE_VIDEO',
    description: 'Purpose of the upload (e.g. EPISODE_VIDEO, AVATAR, BANNER)',
  })
  @IsString({ message: 'This must be a string' })
  purpose: string;

  @ApiProperty({
    example: 'video/mp4',
    description: 'MIME type of the uploaded file',
  })
  @IsString({ message: 'This must be a string' })
  mimeType: string;

  constructor(contentType: string, purpose: string, mimeType: string) {
    this.contentType = contentType;
    this.purpose = purpose;
    this.mimeType = mimeType;
  }
}
