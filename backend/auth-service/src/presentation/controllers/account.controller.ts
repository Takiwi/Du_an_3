import { UpdateAccountUseCase } from '@application/useCases/account/updateAccount.usecase';
import { ChangePasswordUseCase } from '@application/useCases/changePassword/changePassword.usecase';
import { Body, Controller, Patch, UseGuards } from '@nestjs/common';
import { ApiSuccessResponse, ApplyApiErrorsResponse } from '@packages/api-docs';
import {
  RoleAndPermissionGuard,
  Roles,
  Permissions,
} from '@packages/authorization';
import { AppError } from '@packages/pattern';
import { ClsService } from '@packages/request-context';
import { ERROR_DEFINITIONS } from '@presentation/configs/error.config';
import { ChangePasswordDto } from '@presentation/dto/requests/changePassword.dto';
import { UpdateAccountDto } from '@presentation/dto/requests/updateAccount.dto';
import { AuthResponseDto } from '@presentation/dto/responses/authResponse.dto';

@UseGuards(RoleAndPermissionGuard)
@Controller('account')
export class AccountController {
  constructor(
    private readonly clsService: ClsService,
    private readonly changePasswordUseCase: ChangePasswordUseCase,
    private readonly updateAccountUseCase: UpdateAccountUseCase,
  ) {}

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

    return result.value;
  }

  @ApiSuccessResponse({
    status: 200,
    model: AuthResponseDto,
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
}
