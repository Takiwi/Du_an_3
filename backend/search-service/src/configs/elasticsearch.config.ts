import { registerAs } from '@nestjs/config';

export default registerAs('elasticsearch', () => ({
  url: process.env.ELASTICSEARCH_NODE,
  animeIndex: process.env.ANIME_INDEX,
}));
