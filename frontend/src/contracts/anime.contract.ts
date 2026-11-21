/**
 * Anime Contract — Chuẩn hóa theo Backend API To-Do List (docs/backend-api-todo.md)
 * Giai đoạn 2 & 3: Bổ sung posterUrl, bannerUrl, totalEpisodes, episodes list, categories
 */

export interface EpisodeDetailDto {
  id: string;
  animeId: string;
  episodeNumber: number;
  title: string;
  duration: number; // Thời lượng (giây)
  thumbnailUrl: string;
  videoMediaId?: string;
  videoUrl?: string; // HLS playlist URL (.m3u8)
  status: "READY" | "PROCESSING" | "PENDING";
  progressSeconds?: number; // Tiến độ xem của người dùng (khi đã login)
}

export interface CharacterDto {
  id: string;
  name: string;
  japaneseName?: string;
  role: "MAIN" | "SUPPORTING";
  imageUrl: string;
  voiceActor: {
    id: string;
    name: string;
    japaneseName?: string;
    language: string;
    imageUrl: string;
  };
}

export interface RecommendedAnimeDto {
  id: string;
  title: string;
  posterUrl: string;
  rating: string;
  year: string;
  episode: string;
  sub: string;
  type?: string;
}

export interface AnimeDetailDto {
  id: string;
  title: string;
  slug: string;
  englishTitle?: string;
  japaneseTitle?: string;
  description: string;
  posterUrl: string; // Tỷ lệ 2:3 (300x450 specs)
  bannerUrl: string; // Tỷ lệ 16:9 (1920x1080 specs)
  trailerUrl?: string;
  rating: number; // Ví dụ: 8.8
  ratingCount: number; // Số lượt đánh giá
  rank?: number; // Thứ hạng (Top Anime)
  popularity?: number; // Xếp hạng độ phổ biến
  views: number;
  season: "WINTER" | "SPRING" | "SUMMER" | "FALL";
  year: number;
  status: "ONGOING" | "COMPLETED" | "UPCOMING";
  type: "TV" | "MOVIE" | "OVA" | "SPECIAL";
  studios: string[];
  authors: string[];
  categories: string[]; // Thể loại (Action, Romance,...)
  totalEpisodes: number | null; // Tổng số tập dự kiến
  duration: string; // Ví dụ: "24 phút/tập"
  releaseDate: string | null;
  episodes: EpisodeDetailDto[];
  characters: CharacterDto[];
  recommendations: RecommendedAnimeDto[];
}

export interface GetAnimeListQuery {
  page?: number;
  limit?: number;
  sort?: "latest" | "popular" | "rating";
  season?: "WINTER" | "SPRING" | "SUMMER" | "FALL";
  year?: number;
  category?: string;
  status?: "ONGOING" | "COMPLETED" | "UPCOMING";
}

export interface AnimeListResponseDto {
  items: AnimeDetailDto[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface CategoryDto {
  id: string;
  name: string;
  slug: string;
  animeCount?: number;
}
