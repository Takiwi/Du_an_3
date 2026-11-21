import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import {
  COMMENT_REPOSITORY,
  type ICommentRepository,
} from '@domain/repositories/IComment.repository';
import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import { UpdateCommentInput } from './comment.contract';
import { CommentId } from '@domain/value-objects/commentId.vo';
import { Comment } from '@domain/entities/comment/comment.entity';

@Injectable()
export class UpdateCommentUseCase {
  constructor(
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
    @Inject(COMMENT_REPOSITORY)
    private readonly commentRepository: ICommentRepository,
  ) {}

  async execute(
    userId: string,
    input: UpdateCommentInput,
  ): Promise<Result<Comment, AppError>> {
    // 1. check comment
    const commentId = CommentId.create(input.id);
    if (commentId.isErr()) return err(commentId.error);

    const comment = await this.commentRepository.findById(commentId.value);

    if (!comment) {
      return err(
        new AppError('COMMENT_NOT_FOUND', `Comment (${input.id}) is not found`),
      );
    }

    // 2. check authorization
    if (userId !== comment.getUserId()) {
      return err(
        new AppError('UNAUTHORIZED_USER', `Cannot update other user's comment`),
      );
    }

    // 3. check business rule
    const newComment = comment.update(input);

    if (newComment.isErr()) return err(newComment.error);

    // 4. update comment
    await this.unitOfWork.runInTransaction(async () => {
      await this.commentRepository.updateComment(newComment.value);
    });

    return ok(newComment.value);
  }
}
