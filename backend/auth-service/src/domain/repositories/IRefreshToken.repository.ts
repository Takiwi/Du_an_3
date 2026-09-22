import { Result } from 'neverthrow';
import { RefreshToken } from '../entities/refreshToken/refreshToken.entity';
import { AccountId } from '../value-objects/accountId.vo';
import { AppError } from '@packages/pattern';

export const RT_REPOSITORY_TOKEN = 'IRefreshTokenRepository';

export interface IRefreshTokenRepository {
  findByToken(token: string): Promise<RefreshToken | null>;
  insertRefreshToken(
    refreshToken: RefreshToken,
  ): Promise<Result<void, AppError>>;
  updateTokenAndTokensUsedByToken(
    oldToken: string,
    newToken: string,
  ): Promise<void>;
  deleteByToken(token: string): Promise<Result<void, AppError>>;
  revokeAllForUser(accountId: AccountId): Promise<Result<void, AppError>>;
}
