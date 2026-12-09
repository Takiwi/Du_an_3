import { IdDto } from '@packages/api-docs';
import { CreateProfileDto } from '../requests/createProfile.dto';
import { ApiProperty, IntersectionType } from '@nestjs/swagger';

export class UserProfileResponseDto extends IntersectionType(
  IdDto,
  CreateProfileDto,
) {
  @ApiProperty({
    example: 'https://d31hqr84vlcjuz.cloudfront.net/avatars/user-1.jpg',
    nullable: true,
    description: 'Đường dẫn ảnh đại diện của user',
  })
  avatar: string | null;

  @ApiProperty({
    example: 'Yêu thích anime thể loại hành động & phiêu lưu',
    nullable: true,
    description: 'Giới thiệu bản thân của user',
  })
  bio: string | null;

  constructor(avatar: string | null, bio: string | null) {
    super();
    this.avatar = avatar;
    this.bio = bio;
  }
}
