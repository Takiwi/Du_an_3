import {
  IsEmail,
  IsString,
  IsStrongPassword,
  MaxLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { CreateAccountInput } from '@application/sagas/account/account.contract';

export class CreateUserDto implements CreateAccountInput {
  @ApiProperty({ format: 'email', example: 'example@gmail.com' })
  @IsEmail({}, { message: 'Invalid email format' })
  email: string;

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

  constructor(email: string, password: string) {
    this.email = email;
    this.password = password;
  }
}
