import { EpisodeId } from '@domain/value-objects/episodeId.vo';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import {
  BaseEpisode,
  DefaultEpisodeInput,
  PureEpisode,
  UpdateEpisodeProps,
} from './episode.contract';

export class Episode {
  private readonly id: EpisodeId;
  private title: string | null;
  private episodeNumber: number;
  private videoMediaId: string | null;
  private duration: bigint | null;
  private status: string;
  private thumbnail: string | null;

  private constructor(
    id: EpisodeId,
    title: string | null,
    episodeNumber: number,
    videoMediaId: string | null,
    duration: bigint | null,
    status: string,
    thumbnail: string | null,
  ) {
    this.id = id;
    this.title = title;
    this.episodeNumber = episodeNumber;
    this.videoMediaId = videoMediaId;
    this.duration = duration;
    this.status = status;
    this.thumbnail = thumbnail;
  }

  static create(props: BaseEpisode): Result<Episode, AppError> {
    if (props.episodeNumber <= 0) {
      return err(
        new AppError(
          'INVALID_NUMBER_IN_EPISODE',
          'The episodeNumber must be a positive integer greater than 0.',
        ),
      );
    }

    if (props.duration && props.duration <= 0) {
      return err(
        new AppError(
          'INVALID_DURATION',
          'The duration must be a positive integer greater than 0.',
        ),
      );
    }

    if (props.status) {
      if (
        !['DRAFT', 'PROCESSING', 'READY', 'PUBLISHED', 'FAILED'].includes(
          props.status,
        )
      ) {
        return err(
          new AppError('INVALID_STATUS', `Status ${props.status} is invalid`),
        );
      }
    } else {
      props.status = 'DRAFT';
    }

    const id = props.id ? EpisodeId.create(props.id) : EpisodeId.createId();

    if (id instanceof EpisodeId) {
      return ok(
        new Episode(
          id,
          props.title,
          props.episodeNumber,
          props.videoMediaId,
          props.duration,
          props.status,
          props.thumbnail,
        ),
      );
    }

    if (id.isErr()) return err(id.error);

    return ok(
      new Episode(
        id.value,
        props.title,
        props.episodeNumber,
        props.videoMediaId,
        props.duration,
        props.status,
        props.thumbnail,
      ),
    );
  }

  static defaultEpisode(props: DefaultEpisodeInput) {
    const defaultVideoMediaId = null;
    const defaultDuration = null;
    const defaultStatus = 'DRAFT';
    const defaultId = EpisodeId.createId();
    const defaultThumbnail = null;

    return new Episode(
      defaultId,
      props.title,
      props.episodeNumber,
      defaultVideoMediaId,
      defaultDuration,
      defaultStatus,
      defaultThumbnail,
    );
  }

  static reconstitute(props: PureEpisode) {
    const id = EpisodeId.reconstitute(props.id);

    return new Episode(
      id,
      props.title,
      props.episodeNumber,
      props.videoMediaId,
      props.duration,
      props.status,
      props.thumbnail,
    );
  }

  update(props: UpdateEpisodeProps): Result<Episode, AppError> {
    if (props.videoMediaId) {
      props.status = 'PROCESSING';
    }

    const updateData = Object.assign(this, props);

    const newEpisode = Episode.create({
      title: updateData.title,
      episodeNumber: updateData.episodeNumber,
      duration: updateData.duration,
      videoMediaId: updateData.videoMediaId,
      status: updateData.status,
      thumbnail: updateData.thumbnail,
      id: this.id.toString(),
    });

    if (newEpisode.isErr()) return err(newEpisode.error);

    return ok(newEpisode.value);
  }

  getId() {
    return this.id;
  }

  getTitle() {
    return this.title;
  }

  getEpisodeNumber() {
    return this.episodeNumber;
  }

  getVideoMediaId() {
    return this.videoMediaId;
  }

  getDuration() {
    return this.duration;
  }

  getStatus() {
    return this.status;
  }

  getThumbnail() {
    return this.thumbnail;
  }
}
