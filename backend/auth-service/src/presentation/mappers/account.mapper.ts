import { Account } from '@domain/entities/account/account.entity';
import { GetListOutput } from '@packages/api-docs';
import {
  AccountItemResponseDto,
  AccountListResponseDto,
} from '@presentation/dto/responses/accountResponse.dto';

export class AccountMapper {
  static toItemDto(account: Account): AccountItemResponseDto {
    return {
      id: account.getId().toString(),
      email: account.getEmail(),
      username: account.getUsername().toString(),
      status: account.getStatus().currentStatus(),
      roleIds: account.getRoleIds().map((id) => id.toString()),
    };
  }

  static toListResponseDto(
    output: GetListOutput<Account>,
  ): AccountListResponseDto {
    return {
      items: output.items.map((account) => AccountMapper.toItemDto(account)),
      pagination: output.pagination,
    };
  }
}
