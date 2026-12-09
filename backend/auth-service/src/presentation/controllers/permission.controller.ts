import { GetPermissionListUseCase } from '@application/useCases/permission/getPermissionList.usecase';
import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiCommonErrors, ApiSuccessResponse } from '@packages/api-docs';
import { Roles, RoleAndPermissionGuard } from '@packages/authorization';
import { PermissionResponseDto } from '@presentation/dto/responses/permissionResponse.dto';
import { PermissionMapper } from '@presentation/mappers/permission.mapper';

@ApiTags('Permission')
@ApiBearerAuth()
@ApiCommonErrors()
@Roles('ADMIN')
@UseGuards(RoleAndPermissionGuard)
@Controller('permissions')
export class PermissionController {
  constructor(
    private readonly getPermissionListUseCase: GetPermissionListUseCase,
  ) {}

  @ApiOperation({
    summary: 'Lấy danh sách quyền (Permissions)',
    description:
      'Trả về toàn bộ danh sách quyền (Permissions) được cấu hình qua seed/migration trong hệ thống (ADMIN)',
  })
  @ApiSuccessResponse({
    status: 200,
    model: PermissionResponseDto,
    isArray: true,
    message: 'Get permission list successfully',
  })
  @Get('')
  async getPermissionList() {
    return PermissionMapper.toArrayResponseDto(
      await this.getPermissionListUseCase.execute(),
    );
  }
}
