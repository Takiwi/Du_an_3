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
import { MEDIA_EVENT_TOKEN } from '@application/ports/IMessaging.port';
import { MediaAssetMessaging } from '@infrastructure/messaging/media.mesaging';
import { S3Service } from '@infrastructure/services/s3.service';
import { S3_TOKEN } from '@application/ports/IS3.port';
import { TranscodeVideoUseCase } from '@application/usecases/transcodeVideo.usecase';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [appConfig, s3Config] }),
    S3Module.register({ name: 'S3_CLIENT' }),
    RabbitMqModule.register({ name: 'RABBITMQ_CLIENT' }),
    AppLoggerModule.forRoot('STREAM_SERVICE'),
  ],
  providers: [
    { provide: FFMPEG_TOKEN, useClass: FFmpegService },
    { provide: MEDIA_EVENT_TOKEN, useClass: MediaAssetMessaging },
    { provide: S3_TOKEN, useClass: S3Service },
    TranscodeVideoUseCase,
  ],
  controllers: [RabbitMqController],
})
export class AppModule {}
