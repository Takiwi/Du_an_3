export const SERVICES = {
  AUTH: process.env.AUTH_SERVICE_URL ?? 'http://localhost:3001',
  ANIME: process.env.ANIME_SERVICE_URL ?? 'http://localhost:3002',
  USER: process.env.USER_SERVICE_URL ?? 'http://localhost:3003',
  SEARCH: process.env.SEARCH_SERVICE_URL ?? 'http://localhost:3004',
  MEDIA: process.env.MEDIA_SERVICE_URL ?? 'http://localhost:3005',
  STREAM: process.env.STREAM_SERVICE_URL ?? 'http://localhost:3006',
};

export const ROUTE_MAP: Record<string, string> = {
  // Auth Service sở hữu 5 prefix:
  auth: SERVICES.AUTH,
  account: SERVICES.AUTH,
  roles: SERVICES.AUTH,
  permissions: SERVICES.AUTH,
  '.well-known': SERVICES.AUTH,
  // Media Service sở hữu 2 prefix:
  media: SERVICES.MEDIA,
  files: SERVICES.MEDIA,
  // Anime Service:
  anime: SERVICES.ANIME,
  episode: SERVICES.ANIME,
  franchise: SERVICES.ANIME,
  rating: SERVICES.ANIME,
  category: SERVICES.ANIME,
  // User Service:
  user: SERVICES.USER,
  comment: SERVICES.USER,
  bookmark: SERVICES.USER,
  'watch-history': SERVICES.USER,
  // Search Service:
  search: SERVICES.SEARCH,
  // Stream Service:
  stream: SERVICES.STREAM,
  play: SERVICES.STREAM,
};
