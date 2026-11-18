import { registerAs } from '@nestjs/config';

export default registerAs('sqs', () => ({
  videoQueueName: process.env.AWS_SQS_VIDEO_QUEUE_NAME,
  videoQueueUrl: process.env.AWS_SQS_VIDEO_UPLOAD_QUEUE_URL,

  imageQueueName: process.env.AWS_SQS_IMAGE_QUEUE_NAME,
  imageQueueUrl: process.env.AWS_SQS_IMAGE_UPLOAD_QUEUE_URL,
  region: process.env.AWS_BUCKET_REGION,
}));
