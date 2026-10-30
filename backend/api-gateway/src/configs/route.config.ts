import { registerAs } from '@nestjs/config';

export default registerAs('route', () => ({
  auth: process.env.AUTH_SERVICE_URL,
  anime: process.env.ANIME_SERVICE_URL,
  stream: process.env.STREAM_SERVICE_URL,
}));
