import { Comment } from '@domain/entities/comment/comment.entity';
import { CommentId } from '@domain/value-objects/commentId.vo';
import { EpisodeId } from '@domain/value-objects/episodeId.vo';

export const COMMENT_REPOSITORY = 'ICommentRepository';

export interface ICommentRepository {
  findById(id: CommentId): Promise<Comment | null>;

  getRootComment(
    episodeId: string,
    limit: number,
    sort: 'newest' | 'oldest',
    cursor?: string,
  ): Promise<Comment[]>;
  getReplyComment(commentId: CommentId, limit: number): Promise<Comment[]>;

  countParentId(parentId: string): Promise<number | null>;

  insertComment(comment: Comment): Promise<void>;

  updateComment(comment: Comment): Promise<void>;

  deleteComment(commentId: CommentId): Promise<void>;

  deleteByEpisodeId(episodeIds: EpisodeId[]): Promise<number>;
}
