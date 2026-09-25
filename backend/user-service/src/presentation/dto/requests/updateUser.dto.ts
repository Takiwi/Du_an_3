import { OmitType, PartialType } from '@nestjs/swagger';
import { CreateProfileDto } from './createProfile.dto';

export class UpdateUserDto extends PartialType(
  OmitType(CreateProfileDto, ['email', 'id']),
) {}
