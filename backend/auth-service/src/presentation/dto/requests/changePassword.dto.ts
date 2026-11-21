import { ApiProperty } from '@nestjs/swagger';
import { IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class ChangePasswordDto {
  @ApiProperty({
    format: 'password',
    example: 'AnimeWaifu@2026',
    description:
      'New password must be 8-64 characters, containing at least one uppercase letter, one lowercase letter, one digit, and one special character (@$!%*?&).',
    writeOnly: true,
    minLength: 8,
    maxLength: 64,
  })
  @IsString({ message: 'This field must be a string' })
  @MinLength(8, { message: 'The password must have at least 8 characters' })
  @MaxLength(64, { message: 'The password must not exceed 64 characters' })
  @Matches(/^[a-zA-Z0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]+$/, {
    message:
      'Passwords may only contain unaccented Latin characters, numbers, and standard keyboard special characters.',
  })
  @Matches(/[A-Z]/, {
    message: 'The password must contain at least one uppercase letter',
  })
  @Matches(/[a-z]/, {
    message: 'The password must contain at least one lowercase letter',
  })
  @Matches(/\d/, {
    message: 'The password must contain at least one digit',
  })
  @Matches(/[@$!%*?&]/, {
    message:
      'The password must contain at least one special character (@$!%*?&)',
  })
  newPassword: string;

  constructor(newPassword: string) {
    this.newPassword = newPassword;
  }
}
