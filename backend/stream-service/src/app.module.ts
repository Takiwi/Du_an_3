import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import appConfig from './configs/app.config';
import { S3Module } from '@packages/s3';
import { RabbitMqModule } from '@packages/messaging';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [appConfig] }),
    S3Module.register({ name: 'S3_CLIENT' }),
    RabbitMqModule.register({ name: 'RABBITMQ_CLIENT' }),
  ],
})
export class AppModule {}
