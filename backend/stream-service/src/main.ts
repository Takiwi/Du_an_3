import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { MicroserviceOptions } from '@nestjs/microservices';
import { MEDIA_QUEUES, RabbitMqService } from '@packages/messaging';
import { Logger } from 'nestjs-pino';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  // logging
  app.useLogger(app.get(Logger));

  const rabbitMqService = app.get(RabbitMqService);

  app.connectMicroservice<MicroserviceOptions>(
    rabbitMqService.getOptions(MEDIA_QUEUES.MEDIA_SERVICE_QUEUE, false),
  );

  await app.startAllMicroservices();
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
