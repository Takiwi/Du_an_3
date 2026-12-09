import { BanAccountUseCase } from '@application/useCases/account/banAccount.usecase';
import { GetAccountUseCase } from '@application/useCases/account/getAccounts.usecase';
import { UpdateAccountUseCase } from '@application/useCases/account/updateAccount.usecase';
import { ChangePasswordUseCase } from '@application/useCases/changePassword/changePassword.usecase';
import { AssignRoleUseCase } from '@application/useCases/role/assignRole.usecase';
import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import {
  ApiCommonErrors,
  ApiSuccessResponse,
  ApplyApiErrorsResponse,
} from '@packages/api-docs';
import {
  Permissions,
  RoleAndPermissionGuard,
  Roles,
} from '@packages/authorization';
import { AppError } from '@packages/pattern';
import { ClsService } from '@packages/request-context';
import { ERROR_DEFINITIONS } from '@presentation/configs/error.config';
import { AssignRoleDto } from '@presentation/dto/requests/assignRole.dto';
import { ChangePasswordDto } from '@presentation/dto/requests/changePassword.dto';
import { GetList } from '@presentation/dto/requests/getList.dto';
import { UpdateAccountDto } from '@presentation/dto/requests/updateAccount.dto';
import { AccountListResponseDto } from '@presentation/dto/responses/accountResponse.dto';
import { AuthResponseDto } from '@presentation/dto/responses/authResponse.dto';
import { AccountMapper } from '@presentation/mappers/account.mapper';

@ApiTags('Account')
@ApiBearerAuth()
@ApiCommonErrors()
@UseGuards(RoleAndPermissionGuard)
@Controller('account')
export class AccountController {
  constructor(
    private readonly clsService: ClsService,
    private readonly changePasswordUseCase: ChangePasswordUseCase,
    private readonly updateAccountUseCase: UpdateAccountUseCase,
    private readonly assignRoleUseCase: AssignRoleUseCase,
    private readonly banAccountUseCase: BanAccountUseCase,
    private readonly getAccountUseCase: GetAccountUseCase,
  ) {}

  @ApiOperation({
    summary: 'Cập nhật thông tin tài khoản hiện tại',
    description:
      'Cho phép người dùng đang đăng nhập cập nhật thông tin tài khoản',
  })
  @ApiSuccessResponse({
    status: 200,
    model: AuthResponseDto,
    message: 'Update account successfully',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'INVALID_UUID',
    'ACCOUNT_NOT_FOUND',
    'USERNAME_ALREADY_EXISTS',
    'USERNAME_INVALID_LENGTH',
    'USERNAME_INVALID_CHARS',
    'USERNAME_RESERVED',
    'HEADER_MISSING',
    'VALIDATION_ERROR',
  ])
  @Roles('ADMIN', 'USER')
  @Patch('update')
  async updateAccount(@Body() updateAccount: UpdateAccountDto) {
    const userId = this.clsService.get('userId');

    if (!userId) {
      throw new AppError('HEADER_MISSING', 'User ID is missing from request');
    }

    const result = await this.updateAccountUseCase.execute(
      userId,
      updateAccount,
    );

    if (result.isErr()) throw result.error;

    return {
      id: result.value.getId().toString(),
      email: result.value.getEmail(),
      status: result.value.getStatus().toString(),
    };
  }

  @ApiOperation({
    summary: 'Đổi mật khẩu tài khoản hiện tại',
    description: 'Đổi mật khẩu cho tài khoản đang đăng nhập',
  })
  @ApiSuccessResponse({
    status: 200,
    message: 'Change password successfully',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'INVALID_UUID',
    'USER_NOT_FOUND',
    'VALIDATION_TOKEN_FALSE',
    'INVALID_PASSWORD',
    'PASSWORD_FORMAT',
    'SAME_CURRENT_PASSWORD',
    'HEADER_MISSING',
  ])
  @Roles('ADMIN', 'USER')
  @Permissions('USER_DATA:WRITE')
  @Patch('change-password')
  async changePassword(@Body() changePasswordDto: ChangePasswordDto) {
    const userId = this.clsService.get('userId');

    if (!userId) {
      throw new AppError('HEADER_MISSING', 'User ID is missing from request');
    }

    const result = await this.changePasswordUseCase.execute(
      userId,
      changePasswordDto.newPassword,
    );

    if (result.isErr()) throw result.error;
  }

  @ApiOperation({
    summary: 'Gán vai trò cho tài khoản (ADMIN)',
    description:
      'Admin gán một hoặc nhiều vai trò (Roles) hiện có trong hệ thống cho một tài khoản theo UUID',
  })
  @ApiParam({ name: 'id', description: 'UUID của tài khoản cần gán roles' })
  @ApiSuccessResponse({
    status: 200,
    message: 'Assign role to account successfully',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'INVALID_UUID',
    'ACCOUNT_NOT_FOUND',
    'ROLE_NOT_FOUND',
    'VALIDATION_ERROR',
  ])
  @Roles('ADMIN')
  @Patch('update-role/:id')
  async updateRoleAccount(
    @Param('id') userId: string,
    @Body() assignRoleDto: AssignRoleDto,
  ) {
    const result = await this.assignRoleUseCase.execute(
      userId,
      assignRoleDto.roleIds,
    );

    if (result.isErr()) throw result.error;
  }

  @ApiOperation({
    summary: 'Khóa (Ban) tài khoản (ADMIN)',
    description:
      'Admin khóa một tài khoản (chuyển trạng thái sang LOCKED) theo UUID',
  })
  @ApiParam({ name: 'id', description: 'UUID của tài khoản cần khóa' })
  @ApiSuccessResponse({
    status: 200,
    message: 'Ban account successfully',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'INVALID_UUID',
    'ACCOUNT_NOT_FOUND',
  ])
  @Roles('ADMIN')
  @Patch('ban/:id')
  async banAccount(@Param('id') userId: string) {
    const result = await this.banAccountUseCase.execute(userId);

    if (result.isErr()) throw result.error;
  }

  @ApiOperation({
    summary: 'Lấy danh sách tài khoản bị khóa / theo trạng thái (ADMIN)',
    description:
      'Admin lấy danh sách tài khoản phân trang (mặc định lọc trạng thái LOCKED)',
  })
  @ApiSuccessResponse({
    status: 200,
    model: AccountListResponseDto,
    message: 'Get banned accounts successfully',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, ['VALIDATION_ERROR'])
  @Roles('ADMIN')
  @Get('bans')
  async getAccounts(@Query() getList: GetList) {
    const result = await this.getAccountUseCase.execute(getList);

    return AccountMapper.toListResponseDto(result);
  }
}
