import { registerAs } from '@nestjs/config';

export default registerAs('s3', () => ({
  bucketName: process.env.AWS_BUCKET_NAME,
  accessKey: process.env.AWS_BUCKET_ACCESS_KEY,
  secretKey: process.env.AWS_BUCKET_SECRET_KEY,
  region: process.env.AWS_BUCKET_REGION,
}));
