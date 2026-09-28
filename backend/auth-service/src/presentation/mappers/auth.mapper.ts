import { RegisterOutputUseCase } from '@application/useCases/register/register.contract';
import { AuthResponseDto } from '../dto/responses/authResponse.dto';

export class AuthMapper {
  static toResponseDto(props: RegisterOutputUseCase): AuthResponseDto {
    return {
      id: props.account.getId().toString(),
      email: props.account.getEmail(),
      status: props.account.getStatus().toString(),
      role: props.roles,
      permission: props.permissions,
    };
  }
}
