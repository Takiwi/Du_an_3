import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { MicroserviceOptions } from '@nestjs/microservices';
import {
  MEDIA_SERVICE_EXCHANGE,
  RabbitMqService,
  STREAM_MEDIA_QUEUES,
} from '@packages/messaging';
import { Logger } from 'nestjs-pino';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  // logging
  app.useLogger(app.get(Logger));

  // router
  app.setGlobalPrefix('/api/v1');

  // Swagger OpenAPI
  const config = new DocumentBuilder()
    .setTitle('Stream Service API')
    .setDescription('Tài liệu API cho Stream Service')
    .setVersion('1.0')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const rabbitMqService = app.get(RabbitMqService);

  // rabbit
  app.connectMicroservice<MicroserviceOptions>(
    rabbitMqService.getConsumerOptions(
      STREAM_MEDIA_QUEUES.MAIN_QUEUE,
      false,
      {
        name: MEDIA_SERVICE_EXCHANGE.MEDIA_FANOUT,
        type: 'fanout',
      },
      { dlqQueue: STREAM_MEDIA_QUEUES.DLQ_QUEUE, prefetchCount: 2 },
    ),
  );

  await app.startAllMicroservices();
  await app.listen(process.env.PORT ?? 3006);
}
void bootstrap();
