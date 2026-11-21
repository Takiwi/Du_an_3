import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import {
  COMMENT_REPOSITORY,
  type ICommentRepository,
} from '@domain/repositories/IComment.repository';
import { CommentId } from '@domain/value-objects/commentId.vo';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';

@Injectable()
export class DeleteCommentUseCase {
  constructor(
    @Inject(COMMENT_REPOSITORY)
    private readonly commentRepository: ICommentRepository,
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
  ) {}

  async execute(
    userId: string,
    commentId: string,
  ): Promise<Result<void, AppError>> {
    // 1. check comment
    const id = CommentId.create(commentId);
    if (id.isErr()) return err(id.error);

    const comment = await this.commentRepository.findById(id.value);

    if (!comment) {
      return err(
        new AppError(
          'COMMENT_NOT_FOUND',
          `Comment (${commentId}) is not found`,
        ),
      );
    }

    // 2. check authorization
    if (userId !== comment.getUserId()) {
      return err(
        new AppError('UNAUTHORIZED_USER', `Cannot delete other user's comment`),
      );
    }

    // 3. get replied comment
    const hasRepliedComment = await this.commentRepository.countParentId(
      comment.getId().toString(),
    );

    // 4. delete comment
    if (comment.getParentId() && !hasRepliedComment) {
      await this.unitOfWork.runInTransaction(async () => {
        await this.commentRepository.deleteComment(comment.getId());
      });

      return ok();
    }

    const updateComment = comment.update({ status: 'DELETED' });

    if (updateComment.isErr()) return err(updateComment.error);

    await this.unitOfWork.runInTransaction(async () => {
      await this.commentRepository.updateComment(updateComment.value);
    });

    return ok();
  }
}
