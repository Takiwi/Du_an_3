import {
  Inject,
  Injectable,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SQSClient } from '@aws-sdk/client-sqs';
import { HeadObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { Consumer } from 'sqs-consumer';
import { type ILogger, LOGGER_TOKEN } from '@packages/logging';
import { HandlerUploadedUseCase } from '@application/usecases/handlerUploaded.usecase';
import { AppError } from '@packages/pattern';
import { InfrastructureErrorCode } from '../errors/infrastructure.error';

@Injectable()
export class MediaUploadEventsConsumer
  implements OnModuleInit, OnModuleDestroy
{
  private consumers: Consumer[] = [];

  constructor(
    @Inject('S3_CLIENT') private readonly s3: S3Client,
    @Inject('SQS_CLIENT') private readonly sqs: SQSClient,
    private readonly configService: ConfigService,
    @Inject(LOGGER_TOKEN) private readonly logger: ILogger,
    private readonly handlerUploadedUseCase: HandlerUploadedUseCase,
  ) {}

  onModuleInit() {
    const queueConfigs: Array<{
      name: string;
      url: string;
      visibilityTimeout: number;
    }> = [];

    const videoQueueUrl = this.configService.get<string>('sqs.videoQueueUrl');
    if (videoQueueUrl) {
      queueConfigs.push({
        name: 'VIDEO',
        url: videoQueueUrl,
        visibilityTimeout: 60,
      });
    }

    const imageQueueUrl = this.configService.get<string>('sqs.imageQueueUrl');
    if (imageQueueUrl) {
      queueConfigs.push({
        name: 'IMAGE',
        url: imageQueueUrl,
        visibilityTimeout: 30,
      });
    }

    for (const config of queueConfigs) {
      const consumer = Consumer.create({
        queueUrl: config.url,
        sqs: this.sqs,
        batchSize: 1,
        waitTimeSeconds: 20,
        visibilityTimeout: config.visibilityTimeout,
        handleMessage: async (message) => {
          if (!message.Body) {
            throw new Error('Received an SQS message without a body');
          }

          const objectKeys = await this.handleMessage(message.Body);

          for (const objectKey of objectKeys) {
            const result = await this.handlerUploadedUseCase.execute(objectKey);
            if (result.isErr()) throw result.error;
          }

          return message;
        },
      });

      consumer.on('error', (error) => {
        this.logger.error(`[${config.name}] SQS polling failed`, error);
      });

      consumer.on('processing_error', (error) => {
        this.logger.error(
          `[${config.name}] Failed to process S3 upload event`,
          error,
        );
      });

      consumer.on('timeout_error', (error) => {
        this.logger.error(
          `[${config.name}] Timed out processing S3 upload event`,
          error,
        );
      });

      consumer.start();
      this.consumers.push(consumer);
      this.logger.info(`Started listening for ${config.name} S3 upload events`);
    }
  }

  onModuleDestroy() {
    for (const consumer of this.consumers) {
      consumer.stop({ abort: true });
    }
    this.sqs.destroy();
  }

  private async handleMessage(body: string): Promise<string[]> {
    const notification = JSON.parse(body) as S3UploadNotification;

    if (notification.Event === 's3:TestEvent') {
      this.logger.info('Received S3 test event');
      return [];
    }

    const objectKeys: string[] = [];

    for (const record of notification.Records ?? []) {
      if (
        record.eventSource !== 'aws:s3' ||
        !record.eventName?.startsWith('ObjectCreated:')
      ) {
        continue;
      }

      const bucket = record.s3?.bucket?.name;
      const encodedKey = record.s3?.object?.key;
      if (!bucket || !encodedKey) {
        throw new AppError(
          InfrastructureErrorCode.UPLOAD_FAILED,
          'S3 upload event is missing its bucket or object key',
        );
      }

      const expectedBucket =
        this.configService.getOrThrow<string>('s3.bucketName');
      if (bucket !== expectedBucket) {
        this.logger.warn('Ignoring S3 event for an unexpected bucket', {
          bucket,
        });
        continue;
      }

      const objectKey = decodeURIComponent(encodedKey.replace(/\+/g, ' '));
      const object = await this.s3.send(
        new HeadObjectCommand({
          Bucket: bucket,
          Key: objectKey,
        }),
      );

      this.logger.info('S3 upload completed', {
        objectKey,
        size: object.ContentLength,
      });
      objectKeys.push(objectKey);
    }

    return objectKeys;
  }
}

interface S3UploadNotification {
  Event?: string;
  Records?: Array<{
    eventSource?: string;
    eventName?: string;
    s3?: {
      bucket?: { name?: string };
      object?: { key?: string };
    };
  }>;
}
