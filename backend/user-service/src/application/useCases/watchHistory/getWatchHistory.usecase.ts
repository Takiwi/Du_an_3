import {
  type IWatchHistoryRepository,
  WATCH_HISTORY_REPOSITORY,
} from '@domain/repositories/IWatchHistory.repository';
import { UserId } from '@domain/value-objects/userId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { err, ok, Result } from 'neverthrow';
import { GetWatchHistoryInput } from './watchHistory.contract';
import { AppError } from '@packages/pattern';
import { WatchHistory } from '@domain/entities/watchHistory/watchHistory.entity';
import { GetListOutput } from '@packages/api-docs';

@Injectable()
export class GetWatchHistoryUseCase {
  constructor(
    @Inject(WATCH_HISTORY_REPOSITORY)
    private readonly watchHistoryRepository: IWatchHistoryRepository,
  ) {}

  async execute(
    input: GetWatchHistoryInput,
  ): Promise<Result<GetListOutput<WatchHistory>, AppError>> {
    // 1.check id
    const userId = UserId.create(input.userId);
    if (userId.isErr()) return err(userId.error);

    // 2. create default pagination
    const defaultPage = input.page ?? 1;
    const defaultLimit = input.limit ?? 10;

    // 3. get all watch history
    const watchHistory = await this.watchHistoryRepository.getAll(
      userId.value,
      defaultPage,
      defaultLimit,
    );

    return ok({
      items: watchHistory.item,
      pagination: {
        limit: defaultLimit,
        page: defaultPage,
        total: watchHistory.total,
        totalPages: Math.ceil(watchHistory.total / defaultLimit),
      },
    });
  }
}
