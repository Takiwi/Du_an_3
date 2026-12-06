export interface CreateCommentInput {
  episodeId: string;
  replyToCommentId: string | null;
  content: string;
}

export type UpdateCommentInput = Partial<
  Pick<CreateCommentInput, 'content'>
> & {
  id: string;
  status?: string;
};

export type CommentInfo = {
  id: string;
  userId: string;
  displayName: string;
  username: string;
  avatar: string | null;
  updateAt: Date | null;
  content: string;
  status: string;
  editedAt: Date | null;
};

export type GetCommentOutput = {
  items: CommentInfo[];
  nextCursor: string | null;
  hasMore: boolean;
};

export type GetCommentInput = {
  limit?: number;
  cursor?: string;
  sort?: 'newest' | 'oldest';
};
