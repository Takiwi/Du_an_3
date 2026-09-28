import { AuthStatus } from '@generated/prisma/enums';
import { ApiProperty } from '@nestjs/swagger';

export class AuthResponseDto {
  @ApiProperty({ example: '123' })
  id: string;

  @ApiProperty({ format: 'email', example: 'example@gmail.com' })
  email?: string;

  @ApiProperty({ enum: AuthStatus, example: AuthStatus.VERIFIED })
  status?: string;

  @ApiProperty({ example: ['USER'] })
  role?: string[];

  @ApiProperty({ example: ['USER'] })
  permission?: string[];

  constructor(
    id: string,
    email: string,
    status: string,
    role: string[],
    permission: string[],
  ) {
    this.id = id;
    this.email = email;
    this.status = status;
    this.role = role;
    this.permission = permission;
  }
}
