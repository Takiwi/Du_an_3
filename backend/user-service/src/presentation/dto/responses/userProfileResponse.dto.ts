import { IdDto } from '@packages/api-docs';
import { CreateProfileDto } from '../requests/createProfile.dto';
import { ApiProperty, IntersectionType } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class UserProfileResponseDto extends IntersectionType(
  IdDto,
  CreateProfileDto,
) {
  @ApiProperty({ example: 'VERIFIED' })
  @IsString({ message: 'This is must be an string' })
  status: string;

  @ApiProperty({
    example: 'https://d31hqr84vlcjuz.cloudfront.net/avatars/user-1.jpg',
    nullable: true,
    description: 'Đường dẫn ảnh đại diện của user',
  })
  avatar: string | null;

  constructor(status: string, avatar: string | null) {
    super();
    this.status = status;
    this.avatar = avatar;
  }
}
