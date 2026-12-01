import { registerAs } from '@nestjs/config';

export default registerAs('redis', () => ({
  host: process.env.REDIS_HOST,
  port: parseInt(process.env.REDIS_PORT ?? '6379', 10),
  watchCacheTtl: parseInt(process.env.WATCH_CACHE_TTL ?? '86400', 10),
  episodeCacheTtl: parseInt(process.env.EPISODE_CACHE_TTL ?? '86400', 10),
}));
