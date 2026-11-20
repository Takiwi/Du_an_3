import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { CreateUploadUrlDto } from '@presentation/dto/createUploadUrl.dto';
import { ApiCommonErrors, ApplyApiErrorsResponse } from '@packages/api-docs';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ERROR_DEFINITIONS } from '../configs/error.config';
import { CreateUploadUrlUseCase } from '@application/usecases/CreateUploadUrl.usecase';
import { Roles, RoleAndPermissionGuard } from '@packages/authorization';

@ApiTags('Files')
@ApiBearerAuth()
@ApiCommonErrors()
@UseGuards(RoleAndPermissionGuard)
@Controller('files')
export class S3Controller {
  constructor(
    private readonly createUploadUrlUseCase: CreateUploadUrlUseCase,
  ) {}

  @ApiOperation({ summary: 'Generate S3 presigned upload URL' })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'INVALID_UUID',
    'INVALID_MEDIA_TYPE',
    'INVALID_PURPOSE',
    'INVALID_STATUS',
    'INVALID_FILE_FORMAT',
    'VALIDATION_ERROR',
    'DATA_ALREADY_EXISTS',
    'DATABASE_ERROR',
  ])
  @Roles('ADMIN', 'USER')
  @Post('upload-url')
  async uploadUrl(@Body() createUploadUrlDto: CreateUploadUrlDto) {
    const result =
      await this.createUploadUrlUseCase.execute(createUploadUrlDto);

    if (result.isErr()) throw result.error;

    return result.value;
  }
}
