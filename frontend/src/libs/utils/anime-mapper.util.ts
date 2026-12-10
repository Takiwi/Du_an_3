import type {
  AnimeResponseDto as AnimeServiceItemDto,
  CategoryResponseDto,
  EpisodeResponseDto,
} from '@/generated/anime/model';
import type { AnimeResponseDto as SearchServiceItemDto } from '@/generated/search/model';
import type { WatchHistoryItemResponseDto } from '@/generated/user/model';
import type {
  AnimeDetailDto,
  CategoryDto,
  EpisodeDetailDto,
} from '@/contracts/anime.contract';

const DEFAULT_CLOUDFRONT_DOMAIN = 'd31hqr84vlcjuz.cloudfront.net';
const DEFAULT_POSTER = '/Marin_Kitagawa.jpg';
const DEFAULT_BANNER = '/banner.jpg';

/**
 * Chuẩn hóa field nullable vốn được Orval sinh dạng `{ [key: string]: unknown } | null` hoặc `string | null`.
 */
export function extractNullableString(value: unknown): string | null {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    for (const key of ['url', 'path', 'id', 'value', 'name']) {
      if (typeof record[key] === 'string' && record[key].trim().length > 0) {
        return record[key].trim();
      }
    }
  }
  return null;
}

/**
 * Chuyển đổi đường dẫn ảnh (full URL, local `/...`, S3 prefix `images/...`, hoặc asset UUID) sang URL hiển thị được.
 */
export function resolveMediaUrl(
  raw: unknown,
  purpose: 'poster' | 'banner' | 'thumbnail' | 'avatar' = 'poster',
  fallback: string = DEFAULT_POSTER
): string {
  const str = extractNullableString(raw);
  if (!str) return fallback;

  if (
    str.startsWith('http://') ||
    str.startsWith('https://') ||
    str.startsWith('/') ||
    str.startsWith('blob:') ||
    str.startsWith('data:')
  ) {
    return str;
  }

  const cdn = process.env.NEXT_PUBLIC_CLOUDFRONT_DOMAIN || DEFAULT_CLOUDFRONT_DOMAIN;
  const variantFile = purpose === 'banner' ? 'large.webp' : 'medium.webp';

  if (str.startsWith('images/')) {
    const normalized = str.endsWith('/') ? `${str}${variantFile}` : str;
    return `https://${cdn}/${normalized}`;
  }

  // Trường hợp backend trả AssetId (UUID) -> lấy biến thể .webp đã xử lý bởi media-service
  return `https://${cdn}/images/${purpose}/${str}/${variantFile}`;
}

export function normalizeSeason(
  season?: string | null
): 'WINTER' | 'SPRING' | 'SUMMER' | 'FALL' {
  const upper = (season || 'SPRING').toUpperCase();
  if (upper === 'WINTER' || upper === 'SPRING' || upper === 'SUMMER' || upper === 'FALL') {
    return upper;
  }
  return 'SPRING';
}

export function toApiSeason(
  season: string
): 'Winter' | 'Spring' | 'Summer' | 'Fall' | undefined {
  const map: Record<string, 'Winter' | 'Spring' | 'Summer' | 'Fall'> = {
    WINTER: 'Winter',
    SPRING: 'Spring',
    SUMMER: 'Summer',
    FALL: 'Fall',
  };
  return map[season.toUpperCase()];
}

export function normalizeStatus(
  status?: string | null
): 'ONGOING' | 'COMPLETED' | 'UPCOMING' {
  const upper = (status || '').toUpperCase();
  if (upper === 'COMPLETED') return 'COMPLETED';
  if (upper === 'COMING_SOON' || upper === 'UPCOMING') return 'UPCOMING';
  return 'ONGOING';
}

export function toApiAnimeStatus(
  status: string
): 'COMING_SOON' | 'CURRENT_SHOWING' | 'COMPLETED' | undefined {
  const upper = status.toUpperCase();
  if (upper === 'ONGOING' || upper === 'CURRENT_SHOWING') return 'CURRENT_SHOWING';
  if (upper === 'COMPLETED') return 'COMPLETED';
  if (upper === 'UPCOMING' || upper === 'COMING_SOON') return 'COMING_SOON';
  return undefined;
}

export function normalizeAnimeType(
  type?: string | null
): 'TV' | 'MOVIE' | 'OVA' | 'SPECIAL' {
  const upper = (type || '').toUpperCase();
  if (upper === 'MOVIE') return 'MOVIE';
  if (upper === 'OVA' || upper === 'OVE') return 'OVA';
  if (upper === 'SPECIAL') return 'SPECIAL';
  return 'TV';
}

export function toApiSearchType(
  type: string
): 'TV_SHOW' | 'MOVIE' | 'OVE' | 'SPECIAL' | undefined {
  const upper = type.toUpperCase();
  if (upper === 'TV' || upper === 'TV_SHOW') return 'TV_SHOW';
  if (upper === 'MOVIE') return 'MOVIE';
  if (upper === 'OVA' || upper === 'OVE') return 'OVE';
  if (upper === 'SPECIAL') return 'SPECIAL';
  return undefined;
}

export function extractYear(releaseDate?: string | null, releaseYear?: number | null): number {
  if (typeof releaseYear === 'number' && releaseYear > 1900) return releaseYear;
  if (releaseDate) {
    const parsed = new Date(releaseDate);
    if (!Number.isNaN(parsed.getFullYear())) return parsed.getFullYear();
  }
  return new Date().getFullYear();
}

export interface UIAnimeCardItem {
  id: string;
  title: string;
  image: string;
  episode: string;
  sub: string;
  rating: string;
  year: string;
}

export interface UIRankAnimeItem {
  id: string;
  rank: number;
  title: string;
  image: string;
  rating: string;
  views: string;
  categories: string[];
}

export interface UIContinueWatchingItem {
  id: string;
  animeId: string;
  animeTitle: string;
  episodeNumber: number;
  episodeTitle: string;
  progressSeconds: number;
  durationSeconds: number;
  progressPercent: number;
  progressText: string;
  thumbnail: string;
}

export function formatSecondsToClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatCompactViews(views: number): string {
  if (!Number.isFinite(views) || views <= 0) return '0';
  if (views >= 1_000_000) return `${(views / 1_000_000).toFixed(1)}M`;
  if (views >= 1_000) return `${Math.round(views / 1_000)}K`;
  return String(views);
}

export function mapAnimeDtoToDetail(
  dto: AnimeServiceItemDto | SearchServiceItemDto
): AnimeDetailDto {
  const anyDto = dto as unknown as Record<string, unknown>;
  const releaseDate =
    typeof anyDto.releaseDate === 'string' ? anyDto.releaseDate : null;
  const releaseYear =
    typeof anyDto.releaseYear === 'number' ? anyDto.releaseYear : null;
  const totalEpisodes =
    typeof anyDto.totalEpisodes === 'number' ? anyDto.totalEpisodes : null;

  return {
    id: dto.id,
    title: dto.title,
    slug: dto.id,
    description:
      extractNullableString(anyDto.description) ||
      'Chưa có mô tả cho bộ anime này.',
    posterUrl: resolveMediaUrl(dto.poster, 'poster', DEFAULT_POSTER),
    bannerUrl: resolveMediaUrl(anyDto.banner ?? dto.poster, 'banner', DEFAULT_BANNER),
    rating: Number((dto.rating ?? 0).toFixed(1)),
    ratingCount: 0,
    views: dto.views ?? 0,
    season: normalizeSeason(dto.season),
    year: extractYear(releaseDate, releaseYear),
    status: normalizeStatus(dto.status),
    type: normalizeAnimeType(dto.type),
    studios: Array.isArray(dto.studio) ? dto.studio : [],
    authors: Array.isArray(dto.author) ? dto.author : [],
    categories: Array.isArray(dto.categories) ? dto.categories : [],
    totalEpisodes,
    duration: '24 phút/tập',
    releaseDate,
    episodes: [],
    characters: [],
    recommendations: [],
  };
}

export function mapAnimeDtoToCard(
  dto: AnimeServiceItemDto | SearchServiceItemDto
): UIAnimeCardItem {
  const anyDto = dto as unknown as Record<string, unknown>;
  const totalEp =
    typeof anyDto.totalEpisodes === 'number' && anyDto.totalEpisodes > 0
      ? anyDto.totalEpisodes
      : null;
  const releaseDate =
    typeof anyDto.releaseDate === 'string' ? anyDto.releaseDate : null;
  const releaseYear =
    typeof anyDto.releaseYear === 'number' ? anyDto.releaseYear : null;

  return {
    id: dto.id,
    title: dto.title,
    image: resolveMediaUrl(dto.poster, 'poster', DEFAULT_POSTER),
    episode:
      normalizeAnimeType(dto.type) === 'MOVIE'
        ? 'Movie'
        : totalEp
          ? `${totalEp} Tập`
          : 'Đang cập nhật',
    sub: 'Vietsub',
    rating: (dto.rating ?? 0).toFixed(1),
    year: String(extractYear(releaseDate, releaseYear)),
  };
}

export function mapAnimeDtoToRankItem(
  dto: AnimeServiceItemDto,
  index: number
): UIRankAnimeItem {
  return {
    id: dto.id,
    rank: index + 1,
    title: dto.title,
    image: resolveMediaUrl(dto.poster, 'poster', DEFAULT_POSTER),
    rating: (dto.rating ?? 0).toFixed(1),
    views: formatCompactViews(dto.views ?? 0),
    categories: Array.isArray(dto.categories) ? dto.categories : [],
  };
}

export function buildCategoryTitleMap(
  categories?: CategoryResponseDto[] | null
): Map<string, string> {
  return new Map((categories ?? []).map((c) => [c.id, c.title]));
}

export function applyCategoryTitleMap<T extends { categories: string[] }>(
  item: T,
  categoryMap: Map<string, string>
): T {
  if (categoryMap.size === 0 || !item.categories?.length) return item;
  return {
    ...item,
    categories: item.categories.map((c) => categoryMap.get(c) ?? c),
  };
}

export function mapCategoryDto(dto: CategoryResponseDto): CategoryDto {
  return {
    id: dto.id,
    name: dto.title,
    slug: dto.title,
  };
}

export function mapEpisodeDtoToDetail(
  dto: EpisodeResponseDto,
  animeId: string
): EpisodeDetailDto {
  const statusUpper = (dto.status || 'READY').toUpperCase();
  const normalizedStatus: EpisodeDetailDto['status'] =
    statusUpper === 'PROCESSING'
      ? 'PROCESSING'
      : statusUpper === 'DRAFT' || statusUpper === 'PENDING'
        ? 'PENDING'
        : 'READY';

  return {
    id: dto.id,
    animeId,
    episodeNumber: dto.episodeNumber,
    title: extractNullableString(dto.title) || `Tập ${dto.episodeNumber}`,
    duration: extractDurationSeconds(dto.duration) || 1440,
    thumbnailUrl: resolveMediaUrl(dto.thumbnail, 'thumbnail', DEFAULT_BANNER),
    videoMediaId: extractNullableString(dto.videoMediaId) ?? undefined,
    status: normalizedStatus,
  };
}

function extractDurationSeconds(raw: unknown): number {
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  if (typeof raw === 'string') {
    const num = Number(raw);
    if (Number.isFinite(num)) return num;
  }
  return 0;
}

export function mapWatchHistoryToContinueWatching(
  item: WatchHistoryItemResponseDto
): UIContinueWatchingItem {
  const durationSeconds = item.duration > 0 ? item.duration : 1440;
  const progressSeconds = Math.max(0, item.progressSeconds ?? 0);
  const progressPercent = Math.min(
    100,
    Math.round((progressSeconds / durationSeconds) * 100)
  );
  return {
    id: item.episodeId,
    animeId: item.episodeId,
    animeTitle: item.episodeTitle || `Tập ${item.episodeNumber}`,
    episodeNumber: item.episodeNumber,
    episodeTitle: item.episodeTitle || `Tập ${item.episodeNumber}`,
    progressSeconds,
    durationSeconds,
    progressPercent,
    progressText: `${formatSecondsToClock(progressSeconds)} / ${formatSecondsToClock(durationSeconds)}`,
    thumbnail: resolveMediaUrl(item.thumbnail, 'thumbnail', DEFAULT_BANNER),
  };
}

export function formatTimeAgo(isoDate?: string | null): string {
  if (!isoDate) return 'Gần đây';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Gần đây';
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 60) return 'Vừa xong';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)} phút trước`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} giờ trước`;
  return `${Math.floor(diffSec / 86400)} ngày trước`;
}
