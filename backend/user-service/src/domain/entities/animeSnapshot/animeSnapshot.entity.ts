import { AnimeId } from '@domain/value-objects/animeId.vo';
import { AnimeUpdateProps, BaseAnime, FullAnime } from './anime.contract';
import { err, ok, Result } from 'neverthrow';
import { AppError } from '@packages/pattern';
import { AssetId } from '@domain/value-objects/assetId.vo';

export class AnimeSnapshot {
  private readonly id: AnimeId;
  private title: string;
  private poster: AssetId | null;
  private updateAt: Date | null;

  private constructor(
    id: AnimeId,
    title: string,
    poster: AssetId | null,
    updateAt: Date | null,
  ) {
    this.id = id;
    this.title = title;
    this.poster = poster;
    this.updateAt = updateAt;
  }

  static create(props: BaseAnime): Result<AnimeSnapshot, AppError> {
    const animeId = props.id ? AnimeId.create(props.id) : AnimeId.createId();

    let poster: AssetId | null = null;
    if (props.poster) {
      const result = AssetId.create(props.poster);

      if (result.isErr()) {
        return err(result.error);
      }

      poster = result.value;
    }

    if (animeId instanceof AnimeId) {
      return ok(
        new AnimeSnapshot(animeId, props.title, poster, props.updateAt),
      );
    }

    if (animeId.isErr()) return err(animeId.error);

    return ok(
      new AnimeSnapshot(animeId.value, props.title, poster, props.updateAt),
    );
  }

  static reconstitute(props: FullAnime) {
    const animeId = AnimeId.reconstitute(props.id);
    const posterId = props.poster ? AssetId.reconstitute(props.poster) : null;

    return new AnimeSnapshot(animeId, props.title, posterId, props.updateAt);
  }

  update(props: AnimeUpdateProps) {
    return AnimeSnapshot.create({
      id: this.id.toString(),
      title: props.title ?? this.title,
      poster:
        props.poster !== undefined
          ? props.poster
          : (this.poster?.toString() ?? null),
      updateAt: props.updateAt !== undefined ? props.updateAt : this.updateAt,
    });
  }

  getId() {
    return this.id;
  }

  getTitle() {
    return this.title;
  }

  getPoster() {
    return this.poster;
  }

  getUpdateAt() {
    return this.updateAt;
  }
}
