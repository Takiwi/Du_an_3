import {
  AnimeUpdateProps,
  BaseAnime,
  FullAnime,
  PureAnime,
  Status,
  Types,
} from './anime.contract';
import { err, ok, Result } from 'neverthrow';
import { AppError } from '@packages/pattern';
import { AnimeId } from '@domain/value-objects/animeId.vo';
import { CategoryId } from '@domain/value-objects/categoryId.vo';
import { ReleaseSchedule } from '@domain/value-objects/releaseSchedule.vo';

export class Anime {
  private readonly _id: AnimeId;
  private title: string;
  private author: string[];
  private studio: string[];
  private releaseSchedule: ReleaseSchedule;
  private categories: CategoryId[];
  private status: Status;
  private type: Types;
  private views: number;
  private rating: number;
  private isPublished: boolean;

  private constructor(
    id: AnimeId,
    title: string,
    author: string[],
    studio: string[],
    releaseSchedule: ReleaseSchedule,
    categories: CategoryId[],
    status: Status,
    type: Types,
    views: number,
    rating: number,
    isPublished: boolean,
  ) {
    this._id = id;
    this.title = title.toLowerCase();
    this.author = author;
    this.studio = studio;
    this.releaseSchedule = releaseSchedule;
    this.categories = categories;
    this.status = status;
    this.type = type;
    this.views = views;
    this.rating = rating;
    this.isPublished = isPublished;
  }

  static create(props: FullAnime): Result<Anime, AppError> {
    const id = AnimeId.createId();

    const combined = Result.combine([
      ReleaseSchedule.create(props.season, props.releaseDate),
      Result.combine(props.categories.map((cate) => CategoryId.create(cate))),
    ]);

    if (combined.isErr()) {
      return err(combined.error);
    }

    const [releaseSchedule, categoryIds] = combined.value;

    if (
      !['COMING_SOON', 'CURRENT_SHOWING', 'COMPLETED'].includes(props.status)
    ) {
      return err(
        new AppError('INVALIDstatus', `Invalid status ${props.status}`),
      );
    }

    if (!['TV_SHOW', 'MOVIE', 'OVE', 'SPECIAL'].includes(props.type)) {
      return err(new AppError('INVALIDtype', `Invalid type ${props.type}`));
    }

    return ok(
      new Anime(
        id,
        props.title,
        props.author,
        props.studio,
        releaseSchedule,
        categoryIds,
        props.status as Status,
        props.type as Types,
        props.views,
        props.rating,
        props.isPublished,
      ),
    );
  }

  static defaultAnime(props: BaseAnime) {
    const defaultTypes = 'MOVIE';
    const defaultStatus = 'COMPLETED';
    const defaultView = 0;
    const defaultRating = 0;
    const defaultCategories = [];
    const defaultIsPublic = false;

    const id = AnimeId.createId();

    const releaseSchedule = ReleaseSchedule.reconstitute(props.season, null);

    return ok(
      new Anime(
        id,
        props.title,
        props.author,
        props.studio,
        releaseSchedule,
        defaultCategories,
        defaultStatus,
        defaultTypes,
        defaultView,
        defaultRating,
        defaultIsPublic,
      ),
    );
  }

  static reconstitute(props: PureAnime) {
    const id = AnimeId.reconstitute(props.id);
    const categoryIds = props.categories.map((cate) =>
      CategoryId.reconstitute(cate),
    );
    const releaseSchedule = ReleaseSchedule.reconstitute(
      props.season,
      props.releaseDate,
    );

    return new Anime(
      id,
      props.title,
      props.author,
      props.studio,
      releaseSchedule,
      categoryIds,
      props.status as Status,
      props.type as Types,
      props.views,
      props.rating,
      props.isPublished,
    );
  }

  update(props: AnimeUpdateProps): Result<Anime, AppError> {
    if (props.releaseDate) {
      if (props.season) {
        const releaseSchedule = ReleaseSchedule.create(
          props.season,
          props.releaseDate,
        );

        if (releaseSchedule.isErr()) return err(releaseSchedule.error);

        this.changeReleaseSchedule(releaseSchedule.value);
      }

      const releaseSchedule = ReleaseSchedule.create(
        this.getReleaseSchedule().getSeason(),
        props.releaseDate,
      );

      if (releaseSchedule.isErr()) return err(releaseSchedule.error);

      this.changeReleaseSchedule(releaseSchedule.value);
    }

    if (props.categories) {
      const categoryIds = Result.combine(
        props.categories.map((cate) => CategoryId.create(cate)),
      );

      if (categoryIds.isErr()) return err(categoryIds.error);

      this.changeCategories(categoryIds.value);
    }

    const animeUpdate = Object.assign(this, props);

    return ok(animeUpdate);
  }

  getId() {
    return this._id;
  }

  getTitle() {
    return this.title;
  }

  getAuthor() {
    return this.author;
  }

  getStudio() {
    return this.studio;
  }

  getReleaseSchedule() {
    return this.releaseSchedule;
  }

  changeReleaseSchedule(releaseSchedule: ReleaseSchedule) {
    this.releaseSchedule = releaseSchedule;
  }

  getStatus() {
    return this.status;
  }

  getType() {
    return this.type;
  }

  getViews() {
    return this.views;
  }

  getRating() {
    return this.rating;
  }

  getCategories() {
    return this.categories;
  }

  changeCategories(ids: CategoryId[]) {
    this.categories = ids;
  }

  getIsPublic() {
    return this.isPublished;
  }
}
