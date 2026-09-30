import { FranchiseId } from '@domain/value-objects/franchiseId.vo';
import {
  BaseFranchise,
  CreateWithoutAnime,
  PureFranchise,
} from './franchise.contract';
import { err, ok, Result } from 'neverthrow';
import { AppError } from '@packages/pattern';
import { AnimeId } from '@domain/value-objects/animeId.vo';

export class Franchise {
  private readonly id: FranchiseId;
  private name: string;
  private anime: AnimeId[];

  private constructor(id: FranchiseId, name: string, anime: AnimeId[]) {
    this.id = id;
    this.name = name;
    this.anime = anime;
  }

  static create(props: BaseFranchise): Result<Franchise, AppError> {
    const id = FranchiseId.create(props.id);

    if (id.isErr()) {
      return err(id.error);
    }

    const combined = Result.combine(
      props.anime.map((id) => AnimeId.create(id)),
    );

    if (combined.isErr()) return err(combined.error);

    return ok(new Franchise(id.value, props.name, combined.value));
  }

  static createWithoutId(props: CreateWithoutAnime) {
    const id = FranchiseId.createId();

    if (props.anime.length > 0) {
      const combined = Result.combine(
        props.anime.map((id) => AnimeId.create(id)),
      );

      if (combined.isErr()) return err(combined.error);

      return ok(new Franchise(id, props.name, combined.value));
    }

    const defaultAnimeId = [];

    return ok(new Franchise(id, props.name, defaultAnimeId));
  }

  static reconstitute(props: PureFranchise) {
    const id = FranchiseId.reconstitute(props.id);

    const animeIds = props.anime.map((id) => AnimeId.reconstitute(id));

    return new Franchise(id, props.name, animeIds);
  }

  getId() {
    return this.id;
  }

  getName() {
    return this.name;
  }

  getAnime() {
    return this.anime;
  }
}
