export type GenreSortOption = 'popular' | 'rating' | 'latest' | 'name';

export interface GenreFilterState {
  selectedSlug: string;
  sortBy: GenreSortOption;
  searchKeyword: string;
}
