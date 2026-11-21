import { GetCommentOutput } from '@application/useCases/comment/comment.contract';
import { CommentResponseDto } from '@presentation/dto/responses/commentResponse.dto';

export class CommentMapper {
  static toResponseDto(comment: GetCommentOutput): CommentResponseDto {
    return new CommentResponseDto(
      comment.items,
      comment.nextCursor,
      comment.hasMore,
    );
  }
}
