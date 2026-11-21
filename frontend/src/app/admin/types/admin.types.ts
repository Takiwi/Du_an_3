export type AdminTabType = 'overview' | 'animes' | 'episodes' | 'users' | 'system';

export interface AdminStats {
  totalAnimes: number;
  totalEpisodes: number;
  totalUsers: number;
  totalViews: number;
  bandwidthUsageGb: number;
  transcodingSuccessRate: number;
}

export interface AdminAnimeItem {
  id: string;
  title: string;
  japaneseTitle?: string;
  posterUrl: string;
  type: 'TV' | 'MOVIE' | 'OVA' | 'SPECIAL';
  season: 'WINTER' | 'SPRING' | 'SUMMER' | 'FALL';
  year: number;
  status: 'ONGOING' | 'COMPLETED' | 'UPCOMING';
  totalEpisodes: number | null;
  rating: number;
  views: number;
  categories: string[];
  studios: string[];
  updatedAt: string;
}

export interface AdminEpisodeItem {
  id: string;
  animeId: string;
  animeTitle: string;
  episodeNumber: number;
  title: string;
  duration: number; // seconds
  videoMediaId: string;
  status: 'READY' | 'PROCESSING' | 'PENDING' | 'FAILED';
  createdAt: string;
}

export interface AdminUserItem {
  id: string;
  username: string;
  email: string;
  avatarUrl: string;
  role: 'ADMIN' | 'USER' | 'VIP';
  status: 'ACTIVE' | 'BANNED';
  createdAt: string;
  lastLogin: string;
}

export interface MicroserviceStatus {
  name: string;
  port: number;
  status: 'HEALTHY' | 'DEGRADED' | 'DOWN';
  latencyMs: number;
  description: string;
}
