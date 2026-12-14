import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from 'nestjs-pino';
import { ValidationError, ValidationPipe } from '@nestjs/common';
import { ValidationFieldException } from '@presentation/errors/validationField.error';
import {
  MEDIA_STREAM_QUEUES,
  RabbitMqService,
  STREAM_SERVICE_EXCHANGE,
} from '@packages/messaging';
import { MicroserviceOptions } from '@nestjs/microservices';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  app.enableShutdownHooks();

  // logging
  app.useLogger(app.get(Logger));

  // router
  app.setGlobalPrefix('/api/v1');

  // Swagger OpenAPI
  const config = new DocumentBuilder()
    .setTitle('Media Service API')
    .setDescription('Tài liệu API cho Media Service')
    .setVersion('1.0')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      transformOptions: { enableImplicitConversion: true },
      whitelist: true,
      forbidNonWhitelisted: true,
      exceptionFactory: (errors: ValidationError[]) => {
        const details = errors.map((error) => ({
          field: error.property,
          constraints: Object.values(error.constraints ?? {}),
        }));

        return new ValidationFieldException('Validation failed', details);
      },
    }),
  );

  // rabbitmq
  const rabbitMqService = app.get(RabbitMqService);

  app.connectMicroservice<MicroserviceOptions>(
    rabbitMqService.getConsumerOptions(
      MEDIA_STREAM_QUEUES.MAIN_QUEUE,
      false,
      {
        name: STREAM_SERVICE_EXCHANGE.STREAM_FANOUT,
        type: 'fanout',
      },
      { dlqQueue: MEDIA_STREAM_QUEUES.DLQ_QUEUE },
    ),
  );

  await app.startAllMicroservices();
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
