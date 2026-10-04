import { Body, Controller, Post } from '@nestjs/common';
import { ObjectStorageService } from 'src/services/objectStorage.service';

@Controller('storage')
export class ObjectStorageController {
  constructor(private readonly objectStorageService: ObjectStorageService) {}

  @Post('upload-url')
  async createUploadUrl(@Body() body: { key: string }) {
    const url = await this.objectStorageService.createUploadUrl(body.key);

    return {
      url,
    };
  }
}
