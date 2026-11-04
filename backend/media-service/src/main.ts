import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from 'nestjs-pino';
import { ValidationError, ValidationPipe } from '@nestjs/common';
import { ValidationFieldException } from '@presentation/errors/validationField.error';
import { RabbitMqService, STREAM_QUEUES } from '@packages/messaging';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { PROTO_PACKAGES, PROTO_PATHS, GRPC_URL } from '@packages/grpc';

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

  const rabbitMqService = app.get(RabbitMqService);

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
  app.connectMicroservice<MicroserviceOptions>(
    rabbitMqService.getOptions(STREAM_QUEUES.STREAM_SERVICE_QUEUE, false),
  );

  // gRPC
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.GRPC,
    options: {
      package: PROTO_PACKAGES.MEDIA,
      protoPath: PROTO_PATHS.MEDIA,
      url: GRPC_URL.MEDIA,
    },
  });

  await app.startAllMicroservices();
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
