export type AdminTabType =
  | 'overview'
  | 'animes'
  | 'episodes'
  | 'categories'
  | 'franchises'
  | 'rbac'
  | 'system';

export interface AdminStats {
  totalAnimes: number;
  totalEpisodes: number;
  totalCategories: number;
  totalRoles: number;
  totalViews: number;
}

export interface AdminAnimeItem {
  id: string;
  title: string;
  description: string;
  posterUrl: string;
  bannerUrl: string;
  type: 'TV' | 'MOVIE' | 'OVA' | 'SPECIAL';
  season: 'WINTER' | 'SPRING' | 'SUMMER' | 'FALL';
  year: number;
  releaseDate: string | null;
  status: 'ONGOING' | 'COMPLETED' | 'UPCOMING';
  isPublished: boolean;
  totalEpisodes: number | null;
  rating: number;
  views: number;
  categories: string[];
  studios: string[];
  authors: string[];
  franchiseName?: string;
  franchiseDescription?: string;
}

export interface AdminEpisodeItem {
  id: string;
  animeId: string;
  animeTitle: string;
  episodeNumber: number;
  title: string;
  duration: number; // seconds
  videoMediaId: string;
  thumbnailUrl: string;
  status: 'READY' | 'PROCESSING' | 'PENDING' | 'FAILED';
}

export interface AdminCategoryItem {
  id: string;
  title: string;
  description: string;
}

export interface AdminFranchiseItem {
  id: string;
  name: string;
  description?: string;
  animeIds: string[];
}

export interface AdminRoleItem {
  id: string;
  name: string;
  maxMembers: number | null;
}

export interface AdminPermissionItem {
  id: string;
  action: string;
  resource: string;
}

export interface GatewayHealthInfo {
  status: string;
  service: string;
  version: string;
  readyStatus: string;
  checkedAt: string;
  latencyMs: number;
  isReachable: boolean;
}
