import { registerAs } from '@nestjs/config';

export default registerAs('route', () => ({
  auth: process.env.AUTH_SERVICE_URL,
  anime: process.env.ANIME_SERVICE_URL,
  user: process.env.USER_SERVICE_URL,
  search: process.env.SEARCH_SERVICE_URL,
  media: process.env.MEDIA_SERVICE_URL,
  stream: process.env.STREAM_SERVICE_URL,
}));
