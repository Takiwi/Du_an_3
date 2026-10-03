import { EpisodeId } from '@domain/value-objects/episodeId.vo';
import { AppError } from '@packages/pattern';
import { err, ok, Result } from 'neverthrow';
import {
  BaseEpisode,
  PureEpisode,
  UpdateEpisodeProps,
} from './episode.contract';

export class Episode {
  private readonly id: EpisodeId;
  private title: string | null;
  private episodeNumber: number;
  private url: string | null;
  private duration: number;

  private constructor(
    id: EpisodeId,
    title: string | null,
    episodeNumber: number,
    url: string | null,
    duration: number,
  ) {
    this.id = id;
    this.title = title;
    this.episodeNumber = episodeNumber;
    this.url = url;
    this.duration = duration;
  }

  static create(props: BaseEpisode): Result<Episode, AppError> {
    const id = EpisodeId.createId();

    if (props.episodeNumber <= 0) {
      return err(
        new AppError(
          'INVALID_NUMBER_IN_EPISODE',
          'The episodeNumber must be a positive integer greater than 0.',
        ),
      );
    }

    if (props.duration <= 0) {
      return err(
        new AppError(
          'INVALID_DURATION',
          'The duration must be a positive integer greater than 0.',
        ),
      );
    }

    return ok(
      new Episode(
        id,
        props.title,
        props.episodeNumber,
        props.url,
        props.duration,
      ),
    );
  }

  static reconstitute(props: PureEpisode) {
    const id = EpisodeId.reconstitute(props.id);

    return new Episode(
      id,
      props.title,
      props.episodeNumber,
      props.url,
      props.duration,
    );
  }

  update(props: UpdateEpisodeProps): Result<Episode, AppError> {
    const updateData = Object.assign(this, props);

    const newEpisode = Episode.create({
      title: updateData.title,
      episodeNumber: updateData.episodeNumber,
      duration: updateData.duration,
      url: updateData.url,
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

  getUrl() {
    return this.url;
  }

  getDuration() {
    return this.duration;
  }
}
