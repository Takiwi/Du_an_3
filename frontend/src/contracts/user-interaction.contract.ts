/**
 * User Interaction & Watch History Contract
 * Bám sát docs/backend-api-todo.md
 */

export interface ContinueWatchingItem {
  id: string;
  animeId: string;
  animeTitle: string;
  posterUrl: string;
  episodeId: string;
  episodeNumber: number;
  episodeTitle: string;
  progressSeconds: number;
  durationSeconds: number;
  updatedAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: "EPISODE" | "SYSTEM" | "COMMENT";
  linkUrl: string;
  createdAt: string;
  isRead: boolean;
}

export interface UserRatingDto {
  animeId: string;
  score: number; // 1 -> 10
}

export interface BookmarkToggleResponse {
  animeId: string;
  isBookmarked: boolean;
  totalBookmarks: number;
}
