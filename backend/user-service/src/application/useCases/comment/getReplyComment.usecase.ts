import {
  type IUserClient,
  USER_CLIENT,
} from '@application/ports/IUserClient.port';
import {
  COMMENT_REPOSITORY,
  type ICommentRepository,
} from '@domain/repositories/IComment.repository';
import { CommentId } from '@domain/value-objects/commentId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import { GetCommentOutput } from './comment.contract';
import { buildCommentsWithAuthors } from './commentAuthor.helper';

@Injectable()
export class GetReplyCommentUseCase {
  constructor(
    @Inject(COMMENT_REPOSITORY)
    private readonly commentRepository: ICommentRepository,
    @Inject(USER_CLIENT) private readonly userClient: IUserClient,
  ) {}

  async execute(
    commentId: string,
    limit: number = 10,
  ): Promise<Result<GetCommentOutput, AppError>> {
    // 1. check id and limit
    const id = CommentId.create(commentId);
    if (id.isErr()) return err(id.error);

    if (limit <= 0 || !Number.isInteger(limit)) {
      return err(
        new AppError('INVALID_LIMIT_REPLY', 'Limit must be greater than to 0'),
      );
    }

    // 2. get reply comment
    const comments = await this.commentRepository.getReplyComment(
      id.value,
      limit,
    );

    // 3. enrich comments with author profiles
    const output = await buildCommentsWithAuthors(
      comments,
      this.userClient,
      limit,
    );

    return ok(output);
  }
}
