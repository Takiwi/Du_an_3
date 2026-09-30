import { FranchiseId } from '@domain/value-objects/franchiseId.vo';
import {
  BaseFranchise,
  CreateWithoutId,
  PureFranchise,
  UpdateFranchiseProps,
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

  static createWithoutId(props: CreateWithoutId) {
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

  update(props: UpdateFranchiseProps): Result<Franchise, AppError> {
    const rawData = Object.assign(this, props);

    const newFranchise = Franchise.create({
      id: rawData.id.toString(),
      name: rawData.name,
      anime: rawData.anime,
    });

    if (newFranchise.isErr()) return err(newFranchise.error);

    return ok(newFranchise.value);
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
