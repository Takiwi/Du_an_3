export type TopTabType = 'rating' | 'popular' | 'trending' | 'seasonal';

export type TopTimeFilter = 'all-time' | 'year-2026' | 'spring-2026';

export interface TopAnimeFilterState {
  tab: TopTabType;
  timeFilter: TopTimeFilter;
  searchQuery: string;
}
