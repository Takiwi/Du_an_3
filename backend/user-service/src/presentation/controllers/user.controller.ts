import {
  Body,
  Controller,
  Get,
  Patch,
  Inject,
  UseGuards,
  UseInterceptors,
  Param,
} from '@nestjs/common';
import {
  ApiCommonErrors,
  ApiSuccessResponse,
  ApplyApiErrorsResponse,
  IdDto,
} from '@packages/api-docs';
import { UserProfileResponseDto } from '../dto/responses/userProfileResponse.dto';
import { GetProfileUseCase } from '@application/useCases/getProfile/getProfile.usecase';
import { UpdateProfileUseCase } from '@application/useCases/updateProfile/updateProfile.usecase';
import { UserProfileMapper } from '../mappers/userProfile.mapper';
import { UpdateUserDto } from '../dto/requests/updateUser.dto';
import { ERROR_DEFINITIONS } from '../configs/error.config';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';
import { LoggingInterceptor } from '../interceptors/logging.interceptor';
import { Permissions, RoleAndPermissionGuard } from '@packages/authorization';
import { ClsService } from '@packages/request-context';

@ApiCommonErrors()
@UseGuards(RoleAndPermissionGuard)
@UseInterceptors(LoggingInterceptor)
@Controller('user/')
export class UserController {
  constructor(
    private readonly getProfileUseCase: GetProfileUseCase,
    private readonly updateProfileUseCase: UpdateProfileUseCase,
    private readonly clsService: ClsService,
    @Inject(LOGGER_TOKEN) private readonly logger: ILogger,
  ) {}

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
  @Permissions('USER_DATA:READ')
  @Get('me')
  async userInfo(@Body() userId: IdDto) {
    const result = await this.getProfileUseCase.execute(userId.id);

    if (result.isErr()) throw result.error;

    return UserProfileMapper.toResponseDto(result.value);
  }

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
  ])
  @Patch('update/:id')
  async update(
    @Param('id') userId: string,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    const result = await this.updateProfileUseCase.execute({
      id: userId,
      ...updateUserDto,
    });

    if (result.isErr()) throw result.error;

    return UserProfileMapper.toResponseDto(result.value);
  }
}
