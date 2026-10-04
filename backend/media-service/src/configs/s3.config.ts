import { registerAs } from '@nestjs/config';

export default registerAs('s3', () => ({
  url: process.env.S3_ENDPOINT,
  region: process.env.S3_REGION,
  accessKey: process.env.S3_ACCESS_KEY,
  secretKey: process.env.S3_SECRET_KEY,
  animeBucket: process.env.S3_ANIME_BUCKET,
}));
