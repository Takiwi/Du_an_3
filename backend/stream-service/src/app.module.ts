import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import appConfig from './configs/app.config';
import { S3Module } from '@packages/s3';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [appConfig] }),
    S3Module.register({ name: 'S3_CLIENT' }),
  ],
})
export class AppModule {}
