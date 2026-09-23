import { registerAs } from '@nestjs/config';

export default registerAs('redis', () => ({
  port: parseInt(process.env.REDIS_PORT ?? '6380', 10),
  host: process.env.REDIS_HOST,
  ttlCache: process.env.TTL_CACHE,
}));
