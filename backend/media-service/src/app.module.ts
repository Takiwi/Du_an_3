import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import s3Config from './configs/s3.config';
import sqsConfig from './configs/sqs.config';
import appConfig from './configs/app.config';
import { S3Module } from '@packages/s3';
import { AppLoggerModule } from '@packages/logging';
import { SQSClient } from '@aws-sdk/client-sqs';
import { ScheduleModule } from '@nestjs/schedule';
import { MEDIA_STREAM_TOPOLOGY, RabbitMqModule } from '@packages/messaging';
import { S3Controller } from '@presentation/controllers/s3.controller';
import { ClsModule, RequestIdMiddleware } from '@packages/request-context';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { PrismaExceptionFilter } from '@presentation/filters/prismaException.filter';
import { HandlerUploadedUseCase } from '@application/usecases/handlerUploaded.usecase';
import { S3_TOKEN } from '@application/ports/IS3.port';
import { S3Service } from '@infrastructure/services/s3.service';
import { PrismaUnitOfWork } from '@infrastructure/services/prismaUnitOfWork.service';
import { TRANSACTION_ROLLBACK_ERROR } from '@application/ports/IUnitOfWork.port';
import { MediaAssetRepository } from '@infrastructure/repositories/mediaAsset.repository';
import { OutboxEventRepository } from '@infrastructure/repositories/outboxEvent.repository';
import { OUTBOX_EVENT_TOKEN } from '@domain/repositories/IOutboxEvent.repository';
import { MEDIA_ASSET_TOKEN } from '@domain/repositories/IMediaAsset.repository';
import { PrismaService } from '@infrastructure/database/prisma.database';
import { PrismaTransaction } from '@infrastructure/services/prisma-transaction-context.service';
import databaseConfig from './configs/database.config';
import { OutboxPublisher } from '@infrastructure/schedulers/outbox-relay.scheduler';
import { FILE_TYPE_TOKEN } from '@application/ports/IFileType.port';
import { FileTypeService } from '@infrastructure/services/fileType.service';
import { StreamEventController } from '@presentation/controllers/streamEvent.controller';
import { HandleTranscodingSuccessUseCase } from '@application/usecases/handleTranscodingSuccess.usecase';
import { FormatResponse } from '@presentation/interceptors/formatResponse.interceptor';
import { DeleteMediaAssetUsecase } from '@application/usecases/deleteMediaAsset.usecase';
import { EVENT_FACTORY_TOKEN } from '@application/ports/IEventFactory.port';
import { EventMapper } from '@infrastructure/mappers/mediaEvent.mapper';
import { MediaUploadEventsConsumer } from '@infrastructure/messaging/mediaUploadEvent.consumer';
import { FANOUT_EVENT_TOKEN } from '@application/ports/IFanoutEvent.port';
import { FanoutMessaging } from '@infrastructure/messaging/fanout.messaging';
import { CreateUploadUrlUseCase } from '@application/usecases/CreateUploadUrl.usecase';
import { AnimeEventController } from '@presentation/controllers/animeEvent.controller';
import { HealthCheckController } from '@presentation/controllers/healthCheck.controller';
import { IMAGE_PROCESSOR } from '@application/ports/IImageProcessor.port';
import { ImageProcessor } from '@infrastructure/services/imageProcessing.service';
import { ProcessImageUseCase } from '@application/usecases/processImage.usecase';

@Module({
  imports: [
    ClsModule,
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, s3Config, sqsConfig, databaseConfig],
    }),
    S3Module.register(),
    AppLoggerModule.forRoot('MEDIA_SERVICE'),
    RabbitMqModule.registerPublisher(),
    RabbitMqModule.registerRetryTopology(MEDIA_STREAM_TOPOLOGY),
    ScheduleModule.forRoot(),
  ],
  providers: [
    { provide: FANOUT_EVENT_TOKEN, useClass: FanoutMessaging },
    { provide: EVENT_FACTORY_TOKEN, useClass: EventMapper },
    { provide: APP_INTERCEPTOR, useClass: FormatResponse },
    { provide: FILE_TYPE_TOKEN, useClass: FileTypeService },
    { provide: OUTBOX_EVENT_TOKEN, useClass: OutboxEventRepository },
    { provide: MEDIA_ASSET_TOKEN, useClass: MediaAssetRepository },
    { provide: TRANSACTION_ROLLBACK_ERROR, useClass: PrismaUnitOfWork },
    { provide: S3_TOKEN, useClass: S3Service },
    { provide: IMAGE_PROCESSOR, useClass: ImageProcessor },
    { provide: APP_FILTER, useClass: PrismaExceptionFilter },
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
    PrismaService,
    PrismaTransaction,
    MediaUploadEventsConsumer,
    HandlerUploadedUseCase,
    OutboxPublisher,
    HandleTranscodingSuccessUseCase,
    DeleteMediaAssetUsecase,
    CreateUploadUrlUseCase,
    ProcessImageUseCase,
  ],
  controllers: [
    S3Controller,
    StreamEventController,
    AnimeEventController,
    HealthCheckController,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
