import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import appConfig from './configs/app.config';
import s3Config from './configs/s3.config';
import { S3Module } from '@packages/s3';
import {
  rabbitmqConfig,
  RabbitMqModule,
  STREAM_MEDIA_TOPOLOGY,
} from '@packages/messaging';
import { AppLoggerModule } from '@packages/logging';
import { RabbitMqController } from '@presentation/controllers/rabbitmq.controller';
import { FFMPEG_TOKEN } from '@application/ports/IFfmpeg.port';
import { FFmpegService } from '@infrastructure/services/ffmpeg.service';
import { FANOUT_EVENT_TOKEN } from '@application/ports/IMessaging.port';
import { S3Service } from '@infrastructure/services/s3.service';
import { S3_TOKEN } from '@application/ports/IS3.port';
import { TranscodeVideoUseCase } from '@application/usecases/transcodeVideo.usecase';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { FormatResponse } from '@presentation/interceptors/formatResponse.interceptor';
import { StreamExceptionFilter } from '@presentation/filters/streamExceptions.filter';
import { FanoutMessaging } from '@infrastructure/messaging/fanout.messaging';
import { StreamController } from '@presentation/controllers/stream.controller';
import { HealthCheckController } from '@presentation/controllers/healthCheck.controller';
import { CreateStreamUrlUseCase } from '@application/usecases/createStreamUrl.usecase';
import { ClsModule, RequestIdMiddleware } from '@packages/request-context';
import {} from '@packages/messaging';
@Module({
  imports: [
    ClsModule,
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, s3Config, rabbitmqConfig],
    }),
    S3Module.register(),
    RabbitMqModule.registerPublisher(),
    RabbitMqModule.registerRetryTopology(STREAM_MEDIA_TOPOLOGY),
    AppLoggerModule.forRoot('STREAM_SERVICE'),
  ],
  providers: [
    { provide: APP_FILTER, useClass: StreamExceptionFilter },
    { provide: APP_INTERCEPTOR, useClass: FormatResponse },
    { provide: FFMPEG_TOKEN, useClass: FFmpegService },
    { provide: FANOUT_EVENT_TOKEN, useClass: FanoutMessaging },
    { provide: S3_TOKEN, useClass: S3Service },
    TranscodeVideoUseCase,
    CreateStreamUrlUseCase,
  ],
  controllers: [RabbitMqController, StreamController, HealthCheckController],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
