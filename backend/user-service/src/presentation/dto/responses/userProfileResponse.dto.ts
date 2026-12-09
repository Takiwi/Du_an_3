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

  @ApiProperty({
    type: String,
    format: 'date-time',
    example: '2026-10-01T08:00:00.000Z',
    description: 'Thời điểm tài khoản tham gia hệ thống',
  })
  createdAt: Date;

  constructor(avatar: string | null, bio: string | null, createdAt: Date) {
    super();
    this.avatar = avatar;
    this.bio = bio;
    this.createdAt = createdAt;
  }
}
