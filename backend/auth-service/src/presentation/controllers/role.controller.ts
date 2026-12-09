import { GetRoleList } from '@application/useCases/role/getRoleList.usecase';
import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiCommonErrors, ApiSuccessResponse } from '@packages/api-docs';
import { RoleAndPermissionGuard, Roles } from '@packages/authorization';
import { RoleResponseDto } from '@presentation/dto/responses/roleResponse.dto';
import { RoleMapper } from '@presentation/mappers/role.mapper';

@ApiTags('Role')
@ApiBearerAuth()
@ApiCommonErrors()
@Roles('ADMIN')
@UseGuards(RoleAndPermissionGuard)
@Controller('roles')
export class RoleController {
  constructor(private readonly getRoleList: GetRoleList) {}

  @ApiOperation({
    summary: 'Lấy danh sách vai trò (Roles)',
    description:
      'Trả về danh sách các vai trò (Roles) được cấu hình qua seed/migration kèm danh sách permission ID (ADMIN)',
  })
  @ApiSuccessResponse({
    status: 200,
    model: RoleResponseDto,
    isArray: true,
    message: 'Get role list successfully',
  })
  @Get('')
  async roleList() {
    return RoleMapper.toArrayResponseDto(await this.getRoleList.execute());
  }
}
