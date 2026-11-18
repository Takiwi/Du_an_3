import { CreateUploadVideoUrlUseCase } from '@application/usecases/createUploadVideoUrl.usecase';
import { Controller, Post, Body } from '@nestjs/common';
import { CreateUploadUrlDto } from '@presentation/dto/createUploadUrl.dto';
import { ApiCommonErrors, ApplyApiErrorsResponse } from '@packages/api-docs';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ERROR_DEFINITIONS } from '../configs/error.config';
import { CreateUploadImageUrlUseCase } from '@application/usecases/createUploadImageUrl.usecase';

@ApiTags('Files')
@ApiCommonErrors()
@Controller('files')
export class S3Controller {
  constructor(
    private readonly createUploadVideoUrlUseCase: CreateUploadVideoUrlUseCase,
    private readonly createUploadImageUrlUseCase: CreateUploadImageUrlUseCase,
  ) {}

  @ApiOperation({ summary: 'Generate S3 presigned upload URL' })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'INVALID_MEDIA_TYPE',
    'INVALID_PURPOSE',
    'INVALID_STATUS',
    'INVALID_FILE_FORMAT',
    'DATABASE_ERROR',
  ])
  @Post('upload-url')
  async uploadUrl(@Body() createUploadUrlDto: CreateUploadUrlDto) {
    if (createUploadUrlDto.mediaType === 'VIDEO') {
      const result =
        await this.createUploadVideoUrlUseCase.execute(createUploadUrlDto);

      if (result.isErr()) throw result.error;

      return result.value;
    }

    const result =
      await this.createUploadImageUrlUseCase.execute(createUploadUrlDto);

    if (result.isErr()) throw result.error;

    return result.value;
  }
}
