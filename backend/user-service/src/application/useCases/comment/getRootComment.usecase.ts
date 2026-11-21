import {
  COMMENT_REPOSITORY,
  type ICommentRepository,
} from '@domain/repositories/IComment.repository';
import { Inject, Injectable } from '@nestjs/common';
import { GetCommentOutput } from './comment.contract';

@Injectable()
export class GetRootCommentUseCase {
  constructor(
    @Inject(COMMENT_REPOSITORY)
    private readonly commentRepository: ICommentRepository,
  ) {}

  async execute(
    episodeId: string,
    limit: number = 10,
  ): Promise<GetCommentOutput> {
    // 1. get root comment
    const comments = await this.commentRepository.getRootComment(
      episodeId,
      limit,
    );

    return {
      items: comments.map((comment) => ({
        id: comment.getId().toString(),
        userId: comment.getUserId(),
        status: comment.getStatus(),
        content: comment.getContent().getValue(),
        editedAt: comment.getEditAt(),
      })),
      nextCursor: comments.at(-1)?.getId().toString() ?? '',
      hasMore: true,
    };
  }
}
