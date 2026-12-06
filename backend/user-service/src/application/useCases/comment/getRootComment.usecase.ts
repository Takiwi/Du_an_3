import {
  type IUserClient,
  USER_CLIENT,
} from '@application/ports/IUserClient.port';
import {
  COMMENT_REPOSITORY,
  type ICommentRepository,
} from '@domain/repositories/IComment.repository';
import { EpisodeId } from '@domain/value-objects/episodeId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import { GetCommentInput, GetCommentOutput } from './comment.contract';
import { buildCommentsWithAuthors } from './commentAuthor.helper';

@Injectable()
export class GetRootCommentUseCase {
  constructor(
    @Inject(COMMENT_REPOSITORY)
    private readonly commentRepository: ICommentRepository,
    @Inject(USER_CLIENT) private readonly userClient: IUserClient,
  ) {}

  async execute(
    episodeId: string,
    input: GetCommentInput,
  ): Promise<Result<GetCommentOutput, AppError>> {
    // 1. validate episodeId
    const epId = EpisodeId.create(episodeId);
    if (epId.isErr()) return err(epId.error);

    // 2. create default value
    const defaultLimit =
      input.limit && input.limit > 0 ? Number(input.limit) : 10;
    const defaultSort = input.sort ?? 'newest';

    // 3. get root comment
    const comments = await this.commentRepository.getRootComment(
      epId.value.toString(),
      defaultLimit,
      defaultSort,
      input.cursor,
    );

    // 4. enrich comments with author profiles
    const output = await buildCommentsWithAuthors(
      comments,
      this.userClient,
      defaultLimit,
    );

    return ok(output);
  }
}
