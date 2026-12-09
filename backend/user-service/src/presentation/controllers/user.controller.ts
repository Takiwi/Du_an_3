import {
  Body,
  Controller,
  Get,
  Patch,
  Inject,
  UseGuards,
} from '@nestjs/common';
import {
  ApiCommonErrors,
  ApiSuccessResponse,
  ApplyApiErrorsResponse,
} from '@packages/api-docs';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserProfileResponseDto } from '../dto/responses/userProfileResponse.dto';
import { UserProfileMapper } from '../mappers/userProfile.mapper';
import { UpdateUserDto } from '../dto/requests/updateUser.dto';
import { ERROR_DEFINITIONS } from '../configs/error.config';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';
import {
  Roles,
  Permissions,
  RoleAndPermissionGuard,
} from '@packages/authorization';
import { ClsService } from '@packages/request-context';
import { GetProfileUseCase } from '@application/useCases/profile/getProfile.usecase';
import { UpdateProfileUseCase } from '@application/useCases/profile/updateProfile.usecase';
import { AppError } from '@packages/pattern';

@ApiTags('User')
@ApiBearerAuth()
@ApiCommonErrors()
@UseGuards(RoleAndPermissionGuard)
@Controller('user/')
export class UserController {
  constructor(
    private readonly getProfileUseCase: GetProfileUseCase,
    private readonly updateProfileUseCase: UpdateProfileUseCase,
    private readonly clsService: ClsService,
    @Inject(LOGGER_TOKEN) private readonly logger: ILogger,
  ) {}

  @ApiOperation({
    summary: 'Lấy thông tin người dùng hiện tại',
    description: 'Trả về thông tin profile của người dùng đang đăng nhập',
  })
  @ApiSuccessResponse({
    status: 200,
    model: UserProfileResponseDto,
    message: 'Get user info successfully',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'INVALID_UUID',
    'USER_NOT_FOUND',
    'VALIDATION_TOKEN_FALSE',
  ])
  @Roles('ADMIN', 'USER')
  @Permissions('USER_DATA:READ')
  @Get('me')
  async userInfo() {
    const userId = this.clsService.get('userId');

    if (!userId) {
      throw new AppError('HEADER_MISSING', 'User ID is missing from request');
    }

    const result = await this.getProfileUseCase.execute(userId);

    if (result.isErr()) throw result.error;

    return UserProfileMapper.toResponseDto(result.value);
  }

  @ApiOperation({
    summary: 'Cập nhật thông tin người dùng',
    description: 'Cập nhật thông tin profile của người dùng đang đăng nhập',
  })
  @ApiSuccessResponse({
    status: 200,
    model: UserProfileResponseDto,
    message: 'Update user info successfully',
  })
  @ApplyApiErrorsResponse(ERROR_DEFINITIONS, [
    'INVALID_UUID',
    'USER_NOT_FOUND',
    'VALIDATION_TOKEN_FALSE',
    'USERNAME_INVALID_LENGTH',
    'USERNAME_INVALID_CHARS',
    'USERNAME_RESERVED',
    'USERNAME_CHANGE_COOLDOWN',
    'USERNAME_ALREADY_EXISTS',
    'INVALID_CONTENT',
    'CONTENT_TOO_LONG',
    'VALIDATION_ERROR',
  ])
  @Roles('ADMIN', 'USER')
  @Permissions('USER_DATA:WRITE')
  @Patch('update/')
  async update(@Body() updateUserDto: UpdateUserDto) {
    const userId = this.clsService.get('userId');

    if (!userId) {
      throw new AppError('HEADER_MISSING', 'User ID is missing from request');
    }

    const result = await this.updateProfileUseCase.execute({
      id: userId,
      ...updateUserDto,
    });

    if (result.isErr()) throw result.error;

    return UserProfileMapper.toResponseDto(result.value);
  }
}
