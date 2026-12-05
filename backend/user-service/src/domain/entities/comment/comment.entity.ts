import { CommentId } from '@domain/value-objects/commentId.vo';
import {
  BaseComment,
  CommentStatus,
  ParentCommentProp,
  PureComment,
  UpdateCommentProps,
} from './comment.contract';
import { err, ok } from 'neverthrow';
import { AppError } from '@packages/pattern';
import { CommentContent } from '@domain/value-objects/commentContent.vo';

export class Comment {
  private readonly id: CommentId;
  private userId: string;
  private episodeId: string;
  private parentId: string | null;
  private replyToUserId: string | null;
  private content: CommentContent;
  private status: CommentStatus;
  private editedAt: Date | null;

  private constructor(
    id: CommentId,
    userId: string,
    episodeId: string,
    parentId: string | null,
    replyToUserId: string | null,
    content: CommentContent,
    status: CommentStatus,
    editedAt: Date | null,
  ) {
    this.id = id;
    this.userId = userId;
    this.episodeId = episodeId;
    this.parentId = parentId;
    this.replyToUserId = replyToUserId;
    this.content = content;
    this.status = status;
    this.editedAt = editedAt;
  }

  static create(props: BaseComment) {
    if (
      props.status &&
      !['PUBLISHED', 'BANNED', 'DELETED'].includes(props.status)
    ) {
      return err(new AppError('INVALID_STATUS', 'Comment status is invalid'));
    }

    if (props.editedAt) {
      const editedAt = new Date(props.editedAt);
      if (editedAt.getTime() > Date.now()) {
        return err(
          new AppError(
            'INVALID_EDIT_AT',
            'Edit at must be later than the current time',
          ),
        );
      }
    }

    if (props.replyToUserId) {
      if (!props.parentId) {
        return err(new AppError('MISSING_PARENT_ID', 'Parent Id is missing'));
      }
    }

    const content = CommentContent.create(props.content);

    if (content.isErr()) return err(content.error);

    const id = props.id ? CommentId.create(props.id) : CommentId.createId();

    const defaultCommentStatus = 'PUBLISHED';
    const defaultEditAt = props.editedAt ?? null;

    if (id instanceof CommentId) {
      return ok(
        new Comment(
          id,
          props.userId,
          props.episodeId,
          props.parentId,
          props.replyToUserId,
          content.value,
          props.status ? (props.status as CommentStatus) : defaultCommentStatus,
          defaultEditAt,
        ),
      );
    }

    if (id.isErr()) return err(id.error);

    return ok(
      new Comment(
        id.value,
        props.userId,
        props.episodeId,
        props.parentId,
        props.replyToUserId,
        content.value,
        props.status ? (props.status as CommentStatus) : defaultCommentStatus,
        defaultEditAt,
      ),
    );
  }

  static parentComment(props: ParentCommentProp) {
    const defaultParentId = null;
    const defaultReplyToUserId = null;
    const defaultStatus = 'PUBLISHED';

    return Comment.create({
      userId: props.userId,
      episodeId: props.episodeId,
      parentId: defaultParentId,
      replyToUserId: defaultReplyToUserId,
      content: props.content,
      status: defaultStatus,
    });
  }

  static reconstitute(props: PureComment) {
    const commentId = CommentId.reconstitute(props.id);
    const content = CommentContent.reconstitute(props.content);

    return new Comment(
      commentId,
      props.userId,
      props.episodeId,
      props.parentId,
      props.replyToUserId,
      content,
      props.status as CommentStatus,
      props.editedAt,
    );
  }

  update(props: UpdateCommentProps) {
    if (props.status) {
      if (!['PUBLISHED', 'BANNED', 'DELETED'].includes(props.status)) {
        return err(new AppError('INVALID_STATUS', 'Comment status is invalid'));
      }

      this.status = props.status as CommentStatus;
    }

    if (props.content) {
      const content = CommentContent.create(props.content);

      if (content.isErr()) return err(content.error);

      this.content = content.value;
    }

    return ok(this);
  }

  canReply(repliedComment: Comment) {
    if (repliedComment.status !== 'PUBLISHED') {
      return err(
        new AppError(
          'INVALID_COMMENT',
          'Cannot reply to comment with a status other than "PUBLISH"',
        ),
      );
    }

    return ok(true);
  }

  getId() {
    return this.id;
  }

  getUserId() {
    return this.userId;
  }

  getEpisodeId() {
    return this.episodeId;
  }

  getParentId() {
    return this.parentId;
  }

  getReplyToUserId() {
    return this.replyToUserId;
  }

  getContent() {
    return this.content;
  }

  getStatus() {
    return this.status;
  }

  getEditedAt() {
    return this.editedAt;
  }
}
