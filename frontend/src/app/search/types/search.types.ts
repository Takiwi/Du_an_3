export type SearchViewMode = 'grid' | 'list';

export interface SearchFiltersState {
  query: string;
  genre: string;
  type: string;
  status: string;
  sort: 'relevance' | 'rating' | 'popular' | 'latest';
  viewMode: SearchViewMode;
}

export const POPULAR_SEARCH_SUGGESTIONS = [
  'Frieren',
  'Dress-Up Darling',
  'Solo Leveling',
  'Chainsaw Man',
  'Jujutsu Kaisen',
  'Oshi no Ko',
  'Romance',
  'Action',
  'Isekai',
  'Movie',
];
