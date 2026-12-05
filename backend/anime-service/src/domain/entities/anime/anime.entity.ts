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
import { Description } from '@domain/value-objects/description.vo';
import { AssetId } from '@domain/value-objects/assetId.vo';
import { Rating } from '@domain/value-objects/rating.vo';

export class Anime {
  private readonly id: AnimeId;
  private title: string;
  private author: string[];
  private studio: string[];
  private releaseSchedule: ReleaseSchedule;
  private categories: CategoryId[];
  private status: Status;
  private type: Types;
  private views: number;
  private rating: Rating;
  private isPublished: boolean;
  private description: Description | null;
  private banner: AssetId | null;
  private poster: AssetId | null;
  private totalEpisodes: number | null;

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
    rating: Rating,
    isPublished: boolean,
    description: Description | null,
    banner: AssetId | null,
    poster: AssetId | null,
    totalEpisodes: number | null,
  ) {
    this.id = id;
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
    this.description = description;
    this.banner = banner;
    this.poster = poster;
    this.totalEpisodes = totalEpisodes;
  }

  static create(props: FullAnime): Result<Anime, AppError> {
    // 1. check time, description, categories
    const combined = Result.combine([
      ReleaseSchedule.create(props.season, props.releaseDate),
      Description.create(props.description),
      Result.combine(props.categories.map((cate) => CategoryId.create(cate))),
    ]);

    if (combined.isErr()) {
      return err(combined.error);
    }

    const [releaseSchedule, description, categoryIds] = combined.value;

    // 2. check status, type
    if (
      !['COMING_SOON', 'CURRENT_SHOWING', 'COMPLETED'].includes(props.status)
    ) {
      return err(
        new AppError('INVALID_STATUS', `Invalid status ${props.status}`),
      );
    }

    if (!['TV_SHOW', 'MOVIE', 'OVE', 'SPECIAL'].includes(props.type)) {
      return err(new AppError('INVALID_TYPE', `Invalid type ${props.type}`));
    }

    // 3. create banner and post default
    let banner: AssetId | null = null;
    if (props.banner) {
      const result = AssetId.create(props.banner);

      if (result.isErr()) {
        return err(result.error);
      }

      banner = result.value;
    }

    let poster: AssetId | null = null;
    if (props.poster) {
      const result = AssetId.create(props.poster);

      if (result.isErr()) {
        return err(result.error);
      }

      poster = result.value;
    }

    // 4. check totalEpisodes
    const totalEpisodes = props.totalEpisodes ?? null;
    if (
      totalEpisodes !== null &&
      (!Number.isInteger(totalEpisodes) || totalEpisodes <= 0)
    ) {
      return err(
        new AppError(
          'INVALID_TOTAL_EPISODES',
          'Total episodes must be an integer greater than 0',
        ),
      );
    }

    if (
      totalEpisodes !== null &&
      props.type === 'MOVIE' &&
      props.totalEpisodes !== 1
    ) {
      return err(
        new AppError(
          'INVALID_TOTAL_EPISODES',
          'Movie consists of only a single episode',
        ),
      );
    }

    // 5. create rating default
    const rating = Rating.ratingDefault();

    // 6. check id
    const id = props.id ? AnimeId.create(props.id) : AnimeId.createId();

    if (id instanceof AnimeId) {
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
          rating,
          props.isPublished,
          description,
          banner,
          poster,
          totalEpisodes,
        ),
      );
    }

    if (id.isErr()) return err(id.error);

    return ok(
      new Anime(
        id.value,
        props.title,
        props.author,
        props.studio,
        releaseSchedule,
        categoryIds,
        props.status as Status,
        props.type as Types,
        props.views,
        rating,
        props.isPublished,
        description,
        banner,
        poster,
        totalEpisodes,
      ),
    );
  }

  static defaultAnime(props: BaseAnime) {
    const defaultTypes = 'MOVIE';
    const defaultStatus = 'COMPLETED';
    const defaultView = 0;
    const defaultCategories = [];
    const defaultIsPublic = false;
    const defaultDescription = null;
    const defaultPoster = null;
    const defaultBanner = null;
    const defaultTotalEpisodes = null;

    const id = AnimeId.createId();

    const releaseSchedule = ReleaseSchedule.reconstitute(props.season, null);
    const defaultRating = Rating.ratingDefault();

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
        defaultDescription,
        defaultBanner,
        defaultPoster,
        defaultTotalEpisodes,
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

    const rating = Rating.reconstitute(props.averageRating, props.ratingCount);
    const description = Description.reconstitute(props.description);
    const banner = props.banner ? AssetId.reconstitute(props.banner) : null;
    const poster = props.poster ? AssetId.reconstitute(props.poster) : null;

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
      rating,
      props.isPublished,
      description,
      banner,
      poster,
      props.totalEpisodes,
    );
  }

  update(props: AnimeUpdateProps): Result<Anime, AppError> {
    const targetType = (props.type ?? this.type) as Types;
    if (
      targetType === 'MOVIE' &&
      props.episodes !== undefined &&
      props.episodes > 1
    ) {
      return err(
        new AppError(
          'UPDATE_MOVIE_CONFLICT',
          'Anime currently has more than one episode',
        ),
      );
    }

    const newAnime = Anime.create({
      id: this.id.toString(),
      title: props.title ?? this.title,
      author: props.author ?? this.author,
      studio: props.studio ?? this.studio,
      season: props.season ?? this.releaseSchedule.getSeason(),
      releaseDate:
        props.releaseDate !== undefined
          ? props.releaseDate
          : this.releaseSchedule.getReleaseDate(),
      categories:
        props.categories !== undefined
          ? props.categories
          : this.categories.map((c) => c.toString()),
      status: props.status ?? this.status,
      type: targetType,
      views: props.views ?? this.views,
      isPublished: props.isPublished ?? this.isPublished,
      description:
        props.description !== undefined
          ? props.description
          : (this.description?.getValue() ?? null),
      banner:
        props.banner !== undefined
          ? props.banner
          : (this.banner?.toString() ?? null),
      poster:
        props.poster !== undefined
          ? props.poster
          : (this.poster?.toString() ?? null),
      totalEpisodes:
        props.totalEpisodes !== undefined
          ? props.totalEpisodes
          : this.totalEpisodes,
    });

    if (newAnime.isErr()) return err(newAnime.error);

    newAnime.value.changeRating(this.rating);

    return ok(newAnime.value);
  }

  getId() {
    return this.id;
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

  changeRating(rating: Rating) {
    this.rating = rating;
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

  getDescription() {
    return this.description;
  }

  changeDescription(description: Description | null) {
    this.description = description;
  }

  getPoster() {
    return this.poster;
  }

  getBanner() {
    return this.banner;
  }

  getTotalEpisodes() {
    return this.totalEpisodes;
  }
}
