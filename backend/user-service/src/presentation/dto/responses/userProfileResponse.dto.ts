import { IdResponseDto } from '@packages/api-docs';
import { CreateProfileDto } from '../requests/createProfile.dto';
import { IntersectionType } from '@nestjs/swagger';

export class UserProfileResponseDto extends IntersectionType(
  IdResponseDto,
  CreateProfileDto,
) {}
