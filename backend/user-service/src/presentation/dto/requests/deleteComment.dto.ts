import { PickType } from '@nestjs/swagger';
import { UpdateCommentDto } from './updateComment.dto';

export class DeleteCommentDto extends PickType(UpdateCommentDto, ['id']) {}
