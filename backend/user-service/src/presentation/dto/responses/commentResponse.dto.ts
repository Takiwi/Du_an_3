import {
  CommentInfo,
  GetCommentOutput,
} from '@application/useCases/comment/comment.contract';
import { Comment } from '@domain/entities/comment/comment.entity';

export class CommentResponseDto implements GetCommentOutput {
  items: CommentInfo[];
  nextCursor: string;
  hasMore: boolean;

  constructor(items: CommentInfo[], nextCursor: string, hasMore: boolean) {
    this.items = items;
    this.nextCursor = nextCursor;
    this.hasMore = hasMore;
  }
}
