import {
  IsEmail,
  IsString,
  IsStrongPassword,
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
    example: '12345678',
    writeOnly: true,
    minLength: 8,
    maxLength: 64,
  })
  @IsString({ message: 'This field must be a string' })
  @MaxLength(64, { message: 'The password must not exceed 64 characters' })
  @IsStrongPassword({}, { message: 'Password is not strong enough.' })
  password: string;

  constructor(email: string, username: string, password: string) {
    this.email = email;
    this.username = username;
    this.password = password;
  }
}
