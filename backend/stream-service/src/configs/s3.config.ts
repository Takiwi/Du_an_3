import { registerAs } from '@nestjs/config';

export default registerAs('s3', () => ({
  bucketName: process.env.AWS_BUCKET_NAME,
  accessKey: process.env.AWS_BUCKET_ACCESS_KEY,
  secretKey: process.env.AWS_BUCKET_SECRET_KEY,
  region: process.env.AWS_BUCKET_REGION,
  cloudfrontDomain: process.env.CLOUDFRONT_DOMAIN,
  cloudfrontKeyId: process.env.CLOUDFRONT_KEY_ID,
  cloudfrontPrivateKey: process.env.CLOUDFRONT_PRIVATE_KEY_B64,
}));
