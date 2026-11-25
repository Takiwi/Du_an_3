export const PUBLIC_ROUTES = [
  // Auth & Verification
  { method: 'POST', path: '/auth/login' },
  { method: 'POST', path: '/auth/register' },
  { method: 'POST', path: '/auth/refresh' },
  { method: 'GET', path: '/.well-known/jwks.json' },

  // Anime, Episodes & Rating (Public viewing)
  { method: 'GET', path: '/anime' },
  { method: 'GET', path: '/anime/:id' },
  { method: 'GET', path: '/anime/:id/episodes' },
  { method: 'GET', path: '/episode/:id' },
  { method: 'GET', path: '/franchise/:id' },
  { method: 'GET', path: '/rating/rank' },
  { method: 'GET', path: '/category' },
  { method: 'GET', path: '/episode' },
  { method: 'GET', path: '/anime/featured' },

  // Search
  { method: 'GET', path: '/anime/search' },

  // Stream Video (HLS master playlist & signed params)
  { method: 'GET', path: '/play/:id' },

  // Comments (Public read)
  { method: 'GET', path: '/comment/episode/:episodeId' },
  { method: 'GET', path: '/comment/:commentId/replies' },

  // Monitoring & Health
  { method: 'GET', path: '/health' },
  { method: 'GET', path: '/health/live' },
  { method: 'GET', path: '/health/ready' },
  { method: 'GET', path: '/version' },
];
