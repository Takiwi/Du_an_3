import {
  type IUserClient,
  USER_CLIENT,
} from '@application/ports/IUserClient.port';
import {
  COMMENT_REPOSITORY,
  type ICommentRepository,
} from '@domain/repositories/IComment.repository';
import { Inject, Injectable } from '@nestjs/common';
import { GetCommentOutput } from './comment.contract';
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
    limit: number = 10,
  ): Promise<GetCommentOutput> {
    // 1. get root comment
    const comments = await this.commentRepository.getRootComment(
      episodeId,
      limit,
    );

    // 2. enrich comments with author profiles
    return await buildCommentsWithAuthors(comments, this.userClient, limit);
  }
}
