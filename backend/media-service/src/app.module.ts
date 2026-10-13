import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import s3Config from './configs/s3.config';
import appConfig from './configs/app.config';
import { S3Module } from '@packages/s3';
import { AppLoggerModule } from '@packages/logging';
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [appConfig, s3Config] }),
    S3Module.register({ name: 'S3_CLIENT' }),
    AppLoggerModule.forRoot('MEDIA_SERVICE'),
  ],
})
export class AppModule {}
