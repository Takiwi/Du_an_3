import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import {
  MEDIA_SERVICE_EXCHANGE,
  RabbitMqService,
  STREAM_SERVICE_QUEUES,
} from '@packages/messaging';
import { Logger } from 'nestjs-pino';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { PROTO_PACKAGES, PROTO_PATHS, GRPC_URL } from '@packages/grpc';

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

  // gRPC
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.GRPC,
    options: {
      package: PROTO_PACKAGES.STREAM,
      protoPath: PROTO_PATHS.STREAM,
      url: GRPC_URL.STREAM,
    },
  });

  // rabbit
  app.connectMicroservice<MicroserviceOptions>(
    rabbitMqService.getOptionsTopic(STREAM_SERVICE_QUEUES.STREAM_QUEUE, false, {
      name: MEDIA_SERVICE_EXCHANGE.MEDIA_FANOUT,
      type: 'fanout',
    }),
  );

  await app.startAllMicroservices();
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
