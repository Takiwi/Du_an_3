import {
  Controller,
  Post,
  Get,
  Delete,
  Query,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { S3Service } from 'src/services/s3.service';

@Controller('files')
export class S3Controller {
  constructor(private readonly s3: S3Service) {}

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: 5 * 1024 * 1024 } }),
  )
  async upload(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('Thiếu file');
    return this.s3.upload(file);
  }

  @Get('url')
  async url(@Query('key') key: string) {
    return { url: await this.s3.getSignedUrl(key) };
  }

  @Delete()
  async remove(@Query('key') key: string) {
    await this.s3.delete(key);
    return { deleted: true };
  }
}
media-upload-events
arn:aws:sqs:ap-southeast-2:410463756024:media-upload-events
https://sqs.ap-southeast-2.amazonaws.com/410463756024/media-upload-events

arn:aws:s3:::anime-bucket-410463756024