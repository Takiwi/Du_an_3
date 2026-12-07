import { ICommentRepository } from '@domain/repositories/IComment.repository';
import { CommentId } from '@domain/value-objects/commentId.vo';
import { PrismaService } from '@infrastructure/database/prisma.service';
import { PrismaTransaction } from '@infrastructure/services/prisma-transaction-context.service';
import { Injectable } from '@nestjs/common';
import { Comment } from '@domain/entities/comment/comment.entity';
import { EpisodeId } from '@domain/value-objects/episodeId.vo';

@Injectable()
export class CommentRepository implements ICommentRepository {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly prismaTransaction: PrismaTransaction,
  ) {}

  async deleteByEpisodeId(episodeIds: EpisodeId[]): Promise<number> {
    const epIds = episodeIds.map((id) => id.toString());

    // Clear parentId first so self-referencing FK never fails on batch delete
    await this.client.comment.updateMany({
      where: { episodeId: { in: epIds }, parentId: { not: null } },
      data: { parentId: null },
    });

    const result = await this.client.comment.deleteMany({
      where: { episodeId: { in: epIds } },
    });

    return result.count;
  }

  async getRootComment(
    episodeId: string,
    limit: number,
    sort: 'newest' | 'oldest',
    cursor?: string,
  ): Promise<Comment[]> {
    const RESULT_SORT = {
      newest: [{ createdAt: 'desc' as const }, { id: 'desc' as const }],
      oldest: [{ createdAt: 'asc' as const }, { id: 'asc' as const }],
    };

    const results = await this.client.comment.findMany({
      where: { episodeId, parentId: null },
      ...(cursor && { skip: 1, cursor: { id: cursor } }),
      orderBy: RESULT_SORT[sort] ?? RESULT_SORT.newest,
      take: limit + 1,
    });

    return results ? results.map((result) => Comment.reconstitute(result)) : [];
  }

  async getReplyComment(
    commentId: CommentId,
    limit: number,
  ): Promise<Comment[]> {
    const results = await this.client.comment.findMany({
      where: { parentId: commentId.toString() },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      take: limit + 1,
    });

    return results ? results.map((result) => Comment.reconstitute(result)) : [];
  }

  async countParentId(parentId: string): Promise<number | null> {
    return await this.client.comment.count({
      where: { parentId: parentId },
    });
  }

  async findById(id: CommentId): Promise<Comment | null> {
    const result = await this.client.comment.findUnique({
      where: { id: id.toString() },
    });

    return result ? Comment.reconstitute(result) : null;
  }

  async insertComment(comment: Comment): Promise<void> {
    await this.client.comment.create({
      data: {
        id: comment.getId().toString(),
        userId: comment.getUserId(),
        episodeId: comment.getEpisodeId(),
        parentId: comment.getParentId(),
        replyToUserId: comment.getReplyToUserId(),
        content: comment.getContent().getValue(),
        status: comment.getStatus(),
        editedAt: comment.getEditedAt(),
      },
    });
  }

  async updateComment(comment: Comment): Promise<void> {
    await this.client.comment.update({
      where: { id: comment.getId().toString() },
      data: {
        content: comment.getContent().getValue(),
        status: comment.getStatus(),
      },
    });
  }

  async deleteComment(commentId: CommentId): Promise<void> {
    await this.client.comment.delete({
      where: { id: commentId.toString() },
    });
  }

  private get client() {
    return this.prismaTransaction.getPrismaClient(this.prismaService);
  }
}
