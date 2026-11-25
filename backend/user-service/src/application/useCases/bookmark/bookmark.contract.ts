export interface BookmarkInput {
  userId: string;
  animeId: string;
}

export interface GetBookmarksInput {
  userId: string;
  page?: number;
  limit?: number;
}
