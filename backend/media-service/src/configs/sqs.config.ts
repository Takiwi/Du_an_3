import { registerAs } from '@nestjs/config';

export default registerAs('sqs', () => ({
  queueName: process.env.AWS_SQS_QUEUE_NAME,
  queueUrl: process.env.AWS_SQS_MEDIA_UPLOAD_QUEUE_URL,
  region: process.env.AWS_BUCKET_REGION,
}));
