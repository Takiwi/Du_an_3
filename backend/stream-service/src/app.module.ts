import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import appConfig from './configs/app.config';
import s3Config from './configs/s3.config';
import { S3Module } from '@packages/s3';
import { RabbitMqModule } from '@packages/messaging';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [appConfig, s3Config] }),
    S3Module.register({ name: 'S3_CLIENT' }),
    RabbitMqModule.register({ name: 'RABBITMQ_CLIENT' }),
  ],
})
export class AppModule {}
