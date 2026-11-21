import {
  type IUnitOfWork,
  TRANSACTION_ROLLBACK_ERROR,
} from '@application/ports/IUnitOfWork.port';
import { Inject, Injectable } from '@nestjs/common';
import { CreateCommentInput } from './comment.contract';
import { Comment } from '@domain/entities/comment/comment.entity';
import { err, ok, Result } from 'neverthrow';
import { AppError } from '@packages/pattern';
import {
  COMMENT_REPOSITORY,
  type ICommentRepository,
} from '@domain/repositories/IComment.repository';
import { CommentId } from '@domain/value-objects/commentId.vo';

@Injectable()
export class CreateCommentUseCase {
  constructor(
    @Inject(TRANSACTION_ROLLBACK_ERROR)
    private readonly unitOfWork: IUnitOfWork,
    @Inject(COMMENT_REPOSITORY)
    private readonly commentRepository: ICommentRepository,
  ) {}

  async execute(
    userId: string,
    input: CreateCommentInput,
  ): Promise<Result<Comment, AppError>> {
    // 1. check replyToCommentId
    if (!input.replyToCommentId) {
      // 1.1 check business rule
      const comment = Comment.parentComment({
        userId: userId,
        episodeId: input.episodeId,
        content: input.content,
      });

      if (comment.isErr()) return err(comment.error);

      // 1.2 save root comment
      await this.unitOfWork.runInTransaction(async () => {
        await this.commentRepository.insertComment(comment.value);
      });

      return ok(comment.value);
    }

    // 2. get comment
    const commentId = CommentId.create(input.replyToCommentId);
    if (commentId.isErr()) return err(commentId.error);

    const repliedComment = await this.commentRepository.findById(
      commentId.value,
    );

    if (!repliedComment) {
      return err(
        new AppError(
          'COMMENT_NOT_FOUND',
          `Comment ${input.replyToCommentId} is not found`,
        ),
      );
    }

    // 3. check comment
    const parentComment =
      repliedComment.getParentId() ?? repliedComment.getId();

    const comment = Comment.create({
      userId: userId,
      episodeId: repliedComment.getEpisodeId(),
      parentId: parentComment.toString(),
      replyToUserId: repliedComment.getUserId(),
      content: input.content,
    });

    if (comment.isErr()) return err(comment.error);

    const canReply = comment.value.canReply(repliedComment);

    if (canReply.isErr()) return err(canReply.error);

    // 4. insert comment
    await this.unitOfWork.runInTransaction(async () => {
      await this.commentRepository.insertComment(comment.value);
    });

    return ok(comment.value);
  }
}
