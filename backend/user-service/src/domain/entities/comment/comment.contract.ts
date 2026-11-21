export type CommentStatus = 'PUBLISHED' | 'BANNED' | 'DELETED';

export interface BaseComment {
  id?: string;
  userId: string;
  episodeId: string;
  parentId: string | null;
  replyToUserId: string | null;
  content: string;
  status?: string;
  editedAt?: Date | null;
}

export interface PureComment extends BaseComment {
  id: string;
  editedAt: Date | null;
}

export type UpdateCommentProps = Partial<
  Pick<BaseComment, 'content' | 'status'>
>;

export type ParentCommentProp = Pick<
  BaseComment,
  'userId' | 'episodeId' | 'content'
>;
