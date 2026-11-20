import { CreateFranchiseUseCase } from '@application/usecase/franchise/createFranchise.usecase';
import { DeleteFranchiseUseCase } from '@application/usecase/franchise/deleteFranchise.usecase';
import { GetFranchiseUseCase } from '@application/usecase/franchise/getFranchise.usecase';
import { UpdateFranchiseUseCase } from '@application/usecase/franchise/updateFranchise.usecase';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  ApiCommonErrors,
  ApiSuccessResponse,
  ApplyApiErrorsResponse,
} from '@packages/api-docs';
import {
  Roles,
  Permissions,
  RoleAndPermissionGuard,
} from '@packages/authorization';
import { CreateFranchiseDto } from '@presentation/dto/requests/createFranchise.dto';
import { UpdateFranchiseDto } from '@presentation/dto/requests/updateFranchise.dto';
import { FranchiseResponseDto } from '@presentation/dto/responses/franchiseResponse.dto';
import { franchiseMapper } from '@presentation/mapper/franchise.mapper';
import { ERROR_DEFINITIONS } from '../configs/error.config';

@ApiTags('Franchise')
@ApiBearerAuth()
@ApiCommonErrors()
@UseGuards(RoleAndPermissionGuard)
@Controller('franchise')
export class FranchiseController {
  constructor(
    private readonly getFranchiseUseCase: GetFranchiseUseCase,
    private readonly createFranchiseUseCase: CreateFranchiseUseCase,
    private readonly updateFranchiseUseCase: UpdateFranchiseUseCase,
    private readonly deleteFranchiseUseCase: DeleteFranchiseUseCase,
  ) {}

  @ApiOperation({
    summary: 'Lấy thông tin franchise',
    description: 'Lấy chi tiết franchise cùng danh sách anime theo ID',
  })
  @ApiSuccessResponse({
    status: 200,
    model: FranchiseResponseDto,
    message: 'Get franchise successfully',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'INVALID_UUID',
    'FRANCHISE_NOT_FOUND',
  ])
  @Roles('ADMIN', 'USER')
  @Permissions('ANIME_DATA:READ')
  @Get('/:id')
  async getFranchise(@Param('id') id: string) {
    const result = await this.getFranchiseUseCase.execute(id);

    if (result.isErr()) throw result.error;

    return franchiseMapper(result.value);
  }

  @ApiOperation({
    summary: 'Tạo franchise mới',
    description: 'Tạo một franchise mới liên kết với danh sách anime',
  })
  @ApiSuccessResponse({
    status: 201,
    model: FranchiseResponseDto,
    message: 'Create franchise successfully',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'FRANCHISE_ALREADY_EXISTED',
    'INVALID_UUID',
  ])
  @Roles('ADMIN')
  @Permissions('ANIME_DATA:WRITE')
  @Post('create')
  async create(@Body() createFranchiseDto: CreateFranchiseDto) {
    const result =
      await this.createFranchiseUseCase.execute(createFranchiseDto);

    if (result.isErr()) throw result.error;

    return franchiseMapper(result.value);
  }

  @ApiOperation({
    summary: 'Cập nhật franchise',
    description: 'Cập nhật tên, mô tả hoặc danh sách anime của franchise',
  })
  @ApiSuccessResponse({
    status: 200,
    model: FranchiseResponseDto,
    message: 'Update franchise successfully',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'INVALID_UUID',
    'FRANCHISE_NOT_FOUND',
    'INVALID_ANIME_ID_LIST',
  ])
  @Roles('ADMIN')
  @Permissions('ANIME_DATA:WRITE')
  @Patch('update/:id')
  async update(
    @Param('id') id: string,
    @Body() updateFranchiseDto: UpdateFranchiseDto,
  ) {
    const result = await this.updateFranchiseUseCase.execute(
      id,
      updateFranchiseDto,
    );

    if (result.isErr()) throw result.error;

    return franchiseMapper(result.value);
  }

  @ApiOperation({
    summary: 'Xóa franchise',
    description: 'Xóa franchise theo ID',
  })
  @ApiSuccessResponse({
    status: 200,
    message: 'Delete franchise successfully',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'INVALID_UUID',
    'FRANCHISE_NOT_FOUND',
  ])
  @Roles('ADMIN')
  @Permissions('ANIME_DATA:WRITE')
  @Delete('delete/:id')
  async delete(@Param('id') id: string) {
    const result = await this.deleteFranchiseUseCase.execute(id);

    if (result.isErr()) throw result.error;

    return { message: 'Franchise deleted successfully' };
  }
}
