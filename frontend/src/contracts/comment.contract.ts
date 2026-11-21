/**
 * Comment Contract với Phân trang
 * Bám sát mục 4.1 trong docs/backend-api-todo.md
 */

export interface CommentReplyDto {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  createdAt: string;
  content: string;
  likesCount: number;
  isLiked?: boolean;
}

export interface CommentItemDto {
  id: string;
  episodeId: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  createdAt: string;
  content: string;
  likesCount: number;
  isLiked?: boolean;
  repliesCount: number;
  replies?: CommentReplyDto[];
}

export interface GetCommentsQueryDto {
  episodeId?: string;
  animeId?: string;
  limit: number;
  offset?: number;
  cursor?: string;
}

export interface PaginatedCommentsResponseDto {
  items: CommentItemDto[];
  meta: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
}

export interface CreateCommentRequestDto {
  episodeId?: string;
  animeId?: string;
  content: string;
  parentId?: string; // Nếu trả lời bình luận
}
