import { CreateUploadUrlUseCase } from '@application/usecases/createUploadUrl.usecase';
import { Controller, Post, Body } from '@nestjs/common';
import { CreateUploadUrlDto } from '@presentation/dto/createUploadUrl.dto';

@Controller('files')
export class S3Controller {
  constructor(
    private readonly createUploadUrlUseCase: CreateUploadUrlUseCase,
  ) {}

  @Post('upload-url')
  async uploadUrl(@Body() createUploadUrlDto: CreateUploadUrlDto) {
    const result =
      await this.createUploadUrlUseCase.execute(createUploadUrlDto);

    if (result.isErr()) throw result.error;

    return result.value;
  }
}
