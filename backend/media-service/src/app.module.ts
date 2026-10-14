import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import s3Config from './configs/s3.config';
import sqsConfig from './configs/sqs.config';
import appConfig from './configs/app.config';
import { S3Module } from '@packages/s3';
import { AppLoggerModule } from '@packages/logging';
import { SQSClient } from '@aws-sdk/client-sqs';
import { ScheduleModule } from '@nestjs/schedule';
import { S3UploadEventsConsumer } from '@infrastructure/messaging/s3-upload-events.consumer';
import { RabbitMqModule } from '@packages/messaging';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, s3Config, sqsConfig],
    }),
    S3Module.register({ name: 'S3_CLIENT' }),
    AppLoggerModule.forRoot('MEDIA_SERVICE'),
    ScheduleModule.forRoot(),
    RabbitMqModule.register({ name: 'MEDIA_SERVICE' }),
  ],
  providers: [
    {
      provide: 'SQS_CLIENT',
      inject: [ConfigService],
      useFactory: (configService: ConfigService) =>
        new SQSClient({
          region: configService.getOrThrow<string>('sqs.region'),
          credentials: {
            accessKeyId: configService.getOrThrow<string>('s3.accessKey'),
            secretAccessKey: configService.getOrThrow<string>('s3.secretKey'),
          },
        }),
    },
    S3UploadEventsConsumer,
  ],
})
export class AppModule {}
