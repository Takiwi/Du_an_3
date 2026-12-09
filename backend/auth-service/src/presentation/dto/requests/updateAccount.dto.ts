import { UpdateAccountInput } from '@application/useCases/account/account.contract';
import { AuthStatus } from '@generated/prisma/enums';
import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { CreateUserDto } from './createUser.dto';

export class UpdateAccountDto
  extends PartialType(CreateUserDto)
  implements UpdateAccountInput
{
  @ApiPropertyOptional({
    enum: AuthStatus,
    example: AuthStatus.VERIFIED,
    description: 'Trạng thái tài khoản',
  })
  @IsOptional()
  @IsEnum(AuthStatus)
  status?: 'LOCKED' | 'EMAIL_UNVERIFIED' | 'VERIFIED';
}
