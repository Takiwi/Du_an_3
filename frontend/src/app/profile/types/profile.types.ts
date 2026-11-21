export interface UserProfileData {
  id: string;
  username: string;
  email: string;
  avatarUrl: string;
  bannerUrl: string;
  bio?: string;
  status: 'VERIFIED' | 'UNVERIFIED' | 'SUSPENDED';
  role: 'USER' | 'ADMIN' | 'VIP';
  joinedAt: string;
}

export interface UserStats {
  bookmarksCount: number;
  episodesWatched: number;
  totalWatchHours: number;
  avgRating: number;
}

export interface ProfileBookmarkItem {
  id: string;
  animeId: string;
  slug: string;
  title: string;
  posterUrl: string;
  rating: number;
  genres: string[];
  status: string; // 'Đang phát sóng' | 'Hoàn thành'
  totalEpisodes: number;
  currentEpisode: number;
  savedAt: string;
}

export interface ProfileHistoryItem {
  id: string;
  animeId: string;
  animeSlug: string;
  animeTitle: string;
  episodeId: string;
  episodeNumber: number;
  episodeTitle: string;
  thumbnailUrl: string;
  progressSeconds: number;
  durationSeconds: number;
  watchedAt: string;
}

export interface UpdateProfileInput {
  username: string;
  bio?: string;
  avatarUrl?: string;
}

export interface ChangePasswordInput {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export type ProfileTabType = 'overview' | 'bookmarks' | 'history' | 'settings';
