import { IdResponseDto } from '@packages/api-docs';
import { CreateProfileDto } from '../requests/createProfile.dto';
import { ApiProperty, IntersectionType } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class UserProfileResponseDto extends IntersectionType(
  IdResponseDto,
  CreateProfileDto,
) {
  @ApiProperty({ example: 'VERIFIED' })
  @IsString({ message: 'This is must be an string' })
  status: string;

  constructor(status: string) {
    super();
    this.status = status;
  }
}
