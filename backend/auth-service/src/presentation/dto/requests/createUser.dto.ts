import {
  IsEmail,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { RegisterInputUseCase } from '@application/useCases/register/register.contract';

export class CreateUserDto implements RegisterInputUseCase {
  @ApiProperty({ format: 'email', example: 'example@gmail.com' })
  @IsEmail({}, { message: 'Invalid email format' })
  email: string;

  @ApiProperty({ example: 'tanhoang', minLength: 3, maxLength: 30 })
  @IsString({ message: 'This field must be a string' })
  @MinLength(3, { message: 'The username must have at least 3 characters' })
  @MaxLength(30, { message: 'The username must not exceed 30 characters' })
  @Matches(/^[a-zA-Z0-9]+$/, {
    message: 'Usernames may only contain letters and numbers.',
  })
  username: string;

  @ApiProperty({
    format: 'password',
    example: 'AnimeWaifu@2026',
    description:
      'Password must be 8-64 characters, containing at least one uppercase letter, one lowercase letter, one digit, and one special character (@$!%*?&).',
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
  password: string;

  constructor(email: string, username: string, password: string) {
    this.email = email;
    this.username = username;
    this.password = password;
  }
}
