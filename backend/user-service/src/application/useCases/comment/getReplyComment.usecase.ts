import {
  COMMENT_REPOSITORY,
  type ICommentRepository,
} from '@domain/repositories/IComment.repository';
import { CommentId } from '@domain/value-objects/commentId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import { GetCommentOutput } from './comment.contract';

@Injectable()
export class GetReplyCommentUseCase {
  constructor(
    @Inject(COMMENT_REPOSITORY)
    private readonly commentRepository: ICommentRepository,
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

    return ok({
      items: comments.map((comment) => ({
        id: comment.getId().toString(),
        userId: comment.getUserId(),
        status: comment.getStatus(),
        content: comment.getContent().getValue(),
        editedAt: comment.getEditAt(),
      })),
      nextCursor: comments.at(-1)?.getId().toString() ?? '',
      hasMore: true,
    });
  }
}
