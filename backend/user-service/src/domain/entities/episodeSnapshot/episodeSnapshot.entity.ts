import { AssetId } from '@domain/value-objects/assetId.vo';
import { EpisodeId } from '@domain/value-objects/episodeId.vo';
import { BaseEpisode } from './episodeSnapshot.contract';
import { err, ok, Result } from 'neverthrow';
import { AppError } from '@packages/pattern';
import { AnimeId } from '@domain/value-objects/animeId.vo';

export class EpisodeSnapshot {
  private readonly id: EpisodeId;
  private animeId: AnimeId;
  private title: string | null;
  private thumbnail: AssetId | null;
  private updateAt: Date | null;
  private episodeNumber: number;
  private duration: number;

  private constructor(
    id: EpisodeId,
    animeId: AnimeId,
    title: string | null,
    duration: number,
    episodeNumber: number,
    thumbnail: AssetId | null,
    updateAt: Date | null,
  ) {
    this.id = id;
    this.animeId = animeId;
    this.title = title;
    this.duration = duration;
    this.episodeNumber = episodeNumber;
    this.thumbnail = thumbnail;
    this.updateAt = updateAt;
  }

  static create(props: BaseEpisode): Result<EpisodeSnapshot, AppError> {
    const combined = Result.combine([
      EpisodeId.create(props.id),
      AnimeId.create(props.animeId),
    ]);

    if (combined.isErr()) return err(combined.error);

    const [episodeId, animeId] = combined.value;

    let thumbnail: AssetId | null = null;
    if (props.thumbnail) {
      const result = AssetId.create(props.thumbnail);

      if (result.isErr()) {
        return err(result.error);
      }

      thumbnail = result.value;
    }

    return ok(
      new EpisodeSnapshot(
        episodeId,
        animeId,
        props.title,
        props.duration,
        props.episodeNumber,
        thumbnail,
        props.updateAt,
      ),
    );
  }

  static reconstitute(props: BaseEpisode) {
    const id = EpisodeId.reconstitute(props.id);
    const animeId = AnimeId.reconstitute(props.animeId);
    const thumbnail = props.thumbnail
      ? AssetId.reconstitute(props.thumbnail)
      : null;

    return new EpisodeSnapshot(
      id,
      animeId,
      props.title,
      props.duration,
      props.episodeNumber,
      thumbnail,
      props.updateAt,
    );
  }

  getId() {
    return this.id;
  }

  getAnimeId() {
    return this.animeId;
  }

  getTitle() {
    return this.title;
  }

  getDuration() {
    return this.duration;
  }

  getEpisodeNumber() {
    return this.episodeNumber;
  }

  getThumbnail() {
    return this.thumbnail;
  }

  getUpdateAt() {
    return this.updateAt;
  }
}
