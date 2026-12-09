import { ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';
import { CreateProfileDto } from './createProfile.dto';

export class UpdateUserDto extends PartialType(
  OmitType(CreateProfileDto, ['email', 'id', 'username']),
) {
  @ApiPropertyOptional({
    example: 'Yêu thích anime thể loại hành động & phiêu lưu',
    nullable: true,
    maxLength: 1000,
    description: 'Giới thiệu bản thân của người dùng',
  })
  @IsOptional()
  @IsString({ message: 'bio must be a string' })
  @MaxLength(1000, { message: 'bio must not exceed 1000 characters' })
  bio?: string | null;
}
