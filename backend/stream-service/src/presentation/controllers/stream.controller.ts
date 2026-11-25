import { CreateStreamUrlUseCase } from '@application/usecases/createStreamUrl.usecase';
import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import {
  ApiCommonErrors,
  ApiSuccessResponse,
  ApplyApiErrorsResponse,
} from '@packages/api-docs';
import { PublicRoute, RoleAndPermissionGuard } from '@packages/authorization';
import { ERROR_DEFINITIONS } from '../configs/error.config';
import { StreamResponseDto } from '../dto/streamResponse.dto';

@ApiTags('Stream')
@ApiCommonErrors()
@UseGuards(RoleAndPermissionGuard)
@Controller('play')
export class StreamController {
  constructor(
    private readonly createStreamUrlUseCase: CreateStreamUrlUseCase,
  ) {}

  @ApiOperation({
    summary: 'Tạo URL phát video stream (HLS)',
    description:
      'Tạo URL kèm chữ ký số (CloudFront signed parameters) cho file master.m3u8 của video asset (Hỗ trợ khách xem công khai)',
  })
  @ApiParam({
    name: 'id',
    description: 'ID của media asset video cần phát',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiSuccessResponse({
    status: 200,
    model: StreamResponseDto,
    message: 'Create stream url successfully',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, ['OBJECT_NOT_FOUND'])
  @PublicRoute()
  @Get(':id')
  async createUrl(@Param('id') mediaAssetId: string) {
    const result = await this.createStreamUrlUseCase.execute({
      videoMediaId: mediaAssetId,
    });

    if (result.isErr()) throw result.error;

    return result.value;
  }
}
