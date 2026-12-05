import { GetCommentOutput } from '@application/useCases/comment/comment.contract';
import {
  CommentItemResponseDto,
  CommentResponseDto,
} from '@presentation/dto/responses/commentResponse.dto';

export class CommentMapper {
  static toResponseDto(comment: GetCommentOutput): CommentResponseDto {
    return new CommentResponseDto(
      comment.items.map((item) => new CommentItemResponseDto(item)),
      comment.nextCursor,
      comment.hasMore,
    );
  }
}
