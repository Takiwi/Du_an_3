import { UpdateAccountInput } from '@application/useCases/account/account.contract';
import { PartialType } from '@nestjs/swagger';
import { CreateUserDto } from './createUser.dto';

export class UpdateAccountDto
  extends PartialType(CreateUserDto)
  implements UpdateAccountInput
{
  status?: 'LOCKED' | 'EMAIL_UNVERIFIED' | 'VERIFIED';
}
