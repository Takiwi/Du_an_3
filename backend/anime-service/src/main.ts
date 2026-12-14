import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationError, ValidationPipe } from '@nestjs/common';
import { ValidationFieldException } from '@presentation/errors/validationField.error';
import { Logger } from 'nestjs-pino';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
// import { PROTO_PACKAGES, PROTO_PATHS, GRPC_URL } from '@packages/grpc';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import {
  ANIME_MEDIA_QUEUES,
  ANIME_STREAM_QUEUES,
  MEDIA_SERVICE_EXCHANGE,
  RabbitMqService,
  STREAM_SERVICE_EXCHANGE,
} from '@packages/messaging';
import { GRPC_URL, PROTO_PACKAGES, PROTO_PATHS } from '@packages/grpc';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  app.useLogger(app.get(Logger));
  app.enableShutdownHooks();

  // router
  app.setGlobalPrefix('/api/v1');

  // pipes
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      transformOptions: { enableImplicitConversion: true },
      whitelist: true,
      forbidNonWhitelisted: true,
      exceptionFactory: (error: ValidationError[]) => {
        const formatted = error.map((err) => ({
          field: err.property,
          constraints: Object.values(err.constraints ?? {}),
        }));

        return new ValidationFieldException('Validation false', formatted);
      },
    }),
  );

  // Cấu hình tài liệu OpenAPI
  const config = new DocumentBuilder()
    .setTitle('Anime Service API')
    .setDescription('Tài liệu API cho Anime Service')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  // Tạo document
  const document = SwaggerModule.createDocument(app, config);

  // Khởi tạo đường dẫn Swagger UI
  SwaggerModule.setup('api', app, document);

  // rabbitmq
  const rabbitMqService = app.get(RabbitMqService);

  app.connectMicroservice<MicroserviceOptions>(
    rabbitMqService.getConsumerOptions(
      ANIME_STREAM_QUEUES.MAIN_QUEUE,
      false,
      {
        name: STREAM_SERVICE_EXCHANGE.STREAM_FANOUT,
        type: 'fanout',
      },
      { dlqQueue: ANIME_STREAM_QUEUES.DLQ_QUEUE },
    ),
  );

  app.connectMicroservice<MicroserviceOptions>(
    rabbitMqService.getConsumerOptions(
      ANIME_MEDIA_QUEUES.MAIN_QUEUE,
      false,
      {
        name: MEDIA_SERVICE_EXCHANGE.MEDIA_FANOUT,
        type: 'fanout',
      },
      { dlqQueue: ANIME_MEDIA_QUEUES.DLQ_QUEUE },
    ),
  );

  // gRPC
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.GRPC,
    options: {
      package: PROTO_PACKAGES.ANIME,
      protoPath: PROTO_PATHS.ANIME,
      url: GRPC_URL.ANIME,
    },
  });

  await app.startAllMicroservices();
  await app.listen(process.env.PORT ?? 3002);
}
bootstrap();
