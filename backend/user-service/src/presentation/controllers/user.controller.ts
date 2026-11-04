import {
  Body,
  Controller,
  Get,
  Patch,
  Post,
  Inject,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiCommonErrors,
  ApiSuccessResponse,
  ApplyApiErrorsResponse,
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
import { UploadImageDto } from '@presentation/dto/requests/uploadImage.dto';
import { UploadImageUseCase } from '@application/useCases/uploadImage/uploadImage.usecasse';

@ApiCommonErrors()
@UseGuards(RoleAndPermissionGuard)
@UseInterceptors(LoggingInterceptor)
@Controller('user/')
export class UserController {
  constructor(
    private readonly getProfileUseCase: GetProfileUseCase,
    private readonly updateProfileUseCase: UpdateProfileUseCase,
    private readonly uploadImageUseCase: UploadImageUseCase,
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
  async userInfo() {
    const userId = this.clsService.get('userId') as string;

    const result = await this.getProfileUseCase.execute(userId);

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
  @Patch('update/')
  async update(@Body() updateUserDto: UpdateUserDto) {
    const userId = this.clsService.get('userId') as string;

    const result = await this.updateProfileUseCase.execute({
      id: userId,
      ...updateUserDto,
    });

    if (result.isErr()) throw result.error;

    return UserProfileMapper.toResponseDto(result.value);
  }

  @Post('upload/image')
  async upload(@Body() uploadImageDto: UploadImageDto) {
    const userId = this.clsService.get('userId') as string;

    const result = await this.uploadImageUseCase.execute(
      userId,
      uploadImageDto,
    );

    if (result.isErr()) throw result.error;

    return result.value;
  }
}
