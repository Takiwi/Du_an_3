import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import appConfig from './configs/app.config';
import s3Config from './configs/s3.config';
import { S3Module } from '@packages/s3';
import { RabbitMqModule } from '@packages/messaging';
import { AppLoggerModule } from '@packages/logging';
import { RabbitMqController } from '@presentation/controllers/rabbitmq.controller';
import { FFMPEG_TOKEN } from '@application/ports/IFfmpeg.port';
import { FFmpegService } from '@infrastructure/services/ffmpeg.service';
import { FANOUT_EVENT_TOKEN } from '@application/ports/IMessaging.port';
import { S3Service } from '@infrastructure/services/s3.service';
import { S3_TOKEN } from '@application/ports/IS3.port';
import { TranscodeVideoUseCase } from '@application/usecases/transcodeVideo.usecase';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { FormatResponse } from '@presentation/interceptors/formatResponse.interceptor';
import { GRpcController } from '@presentation/controllers/gRpc.controller';
import { FanoutMessaging } from '@infrastructure/messaging/fanout.messaging';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [appConfig, s3Config] }),
    S3Module.register({ name: 'S3_CLIENT' }),
    RabbitMqModule.registerDirectPublisher(),
    AppLoggerModule.forRoot('STREAM_SERVICE'),
  ],
  providers: [
    { provide: APP_INTERCEPTOR, useClass: FormatResponse },
    { provide: FFMPEG_TOKEN, useClass: FFmpegService },
    { provide: FANOUT_EVENT_TOKEN, useClass: FanoutMessaging },
    { provide: S3_TOKEN, useClass: S3Service },
    TranscodeVideoUseCase,
  ],
  controllers: [RabbitMqController, GRpcController],
})
export class AppModule {}
