import { IUserClient } from '@application/ports/IUserClient.port';
import { Comment } from '@domain/entities/comment/comment.entity';
import { CommentInfo, GetCommentOutput } from './comment.contract';

export async function buildCommentsWithAuthors(
  comments: Comment[],
  userClient: IUserClient,
  limit: number,
): Promise<GetCommentOutput> {
  if (comments.length === 0) {
    return {
      items: [],
      nextCursor: null,
      hasMore: false,
    };
  }

  const hasMore = comments.length > limit;
  const pagedComments = hasMore ? comments.slice(0, limit) : comments;

  const userIds = [
    ...new Set(pagedComments.map((comment) => comment.getUserId())),
  ];
  const profiles = await userClient.findManyByIds(userIds);
  const profileMap = new Map(profiles.map((profile) => [profile.id, profile]));

  const items: CommentInfo[] = pagedComments.map((comment) => {
    const author = profileMap.get(comment.getUserId());

    return {
      id: comment.getId().toString(),
      userId: comment.getUserId(),
      displayName: author?.displayName ?? 'Deleted User',
      username: author?.username ?? 'deleted_user',
      avatar: author?.avatar ?? null,
      updateAt: author?.updateAt ?? null,
      content: comment.getContent().getValue(),
      status: comment.getStatus(),
      editedAt: comment.getEditedAt(),
    };
  });

  return {
    items,
    nextCursor: hasMore
      ? (pagedComments.at(-1)?.getId().toString() ?? null)
      : null,
    hasMore,
  };
}
