import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  DeleteMessageCommand,
  ReceiveMessageCommand,
  SQSClient,
} from '@aws-sdk/client-sqs';
import { HeadObjectCommand, S3Client } from '@aws-sdk/client-s3';

@Injectable()
export class S3UploadEventsConsumer implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(S3UploadEventsConsumer.name);
  private readonly sqs: SQSClient;
  private readonly queueUrl: string;
  private running = false;

  constructor(
    private readonly config: ConfigService,
    private readonly s3: S3Client,
    // Inject repository của MediaAsset tại đây
  ) {
    this.queueUrl = this.config.getOrThrow<string>(
      'AWS_SQS_MEDIA_UPLOAD_QUEUE_URL',
    );

    this.sqs = new SQSClient({
      region: this.config.getOrThrow<string>('AWS_REGION'),
    });
  }

  onModuleInit() {
    this.running = true;
    void this.consumeLoop();
  }

  async onModuleDestroy() {
    this.running = false;
    this.sqs.destroy();
  }

  private async consumeLoop(): Promise<void> {
    while (this.running) {
      try {
        const result = await this.sqs.send(
          new ReceiveMessageCommand({
            QueueUrl: this.queueUrl,
            MaxNumberOfMessages: 5,
            WaitTimeSeconds: 20,
            VisibilityTimeout: 60,
          }),
        );

        for (const message of result.Messages ?? []) {
          if (!message.Body || !message.ReceiptHandle) {
            continue;
          }

          try {
            await this.handleMessage(message.Body);

            // Chỉ xóa sau khi xử lý thành công.
            await this.sqs.send(
              new DeleteMessageCommand({
                QueueUrl: this.queueUrl,
                ReceiptHandle: message.ReceiptHandle,
              }),
            );
          } catch (error) {
            this.logger.error(
              'Failed to process S3 upload event',
              error instanceof Error ? error.stack : String(error),
            );

            // Không xóa message khi xử lý thất bại.
            // SQS sẽ cho phép nhận lại sau VisibilityTimeout.
          }
        }
      } catch (error) {
        this.logger.error(
          'SQS polling failed',
          error instanceof Error ? error.stack : String(error),
        );

        // Trong production, nên thêm backoff có giới hạn
        // để tránh lặp lỗi liên tục khi AWS mất kết nối.
      }
    }
  }

  private async handleMessage(body: string): Promise<void> {
    const notification = JSON.parse(body);

    // S3 có thể gửi test event khi mới cấu hình notification.
    if (notification.Event === 's3:TestEvent') {
      this.logger.log('Received S3 test event');
      return;
    }

    for (const record of notification.Records ?? []) {
      if (!record.eventName?.startsWith('ObjectCreated:')) {
        continue;
      }

      const bucket = record.s3.bucket.name;
      const key = decodeURIComponent(record.s3.object.key.replace(/\+/g, ' '));

      const expectedBucket = this.config.getOrThrow<string>('S3_BUCKET_NAME');

      // Chỉ xử lý bucket đã cấu hình.
      if (bucket !== expectedBucket) {
        this.logger.warn(`Ignoring unexpected bucket: ${bucket}`);
        continue;
      }

      const object = await this.s3.send(
        new HeadObjectCommand({
          Bucket: bucket,
          Key: key,
        }),
      );

      this.logger.log(`Upload completed: ${key}, size=${object.ContentLength}`);

      // TODO:
      // 1. Tìm MediaAsset bằng object key.
      // 2. Xác minh object phù hợp với MediaAsset đang PENDING.
      // 3. Cập nhật trạng thái thành UPLOADED.
      // 4. Phát event cho tác vụ tiếp theo.
    }
  }
}
