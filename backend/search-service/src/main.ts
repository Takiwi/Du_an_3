import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { MicroserviceOptions } from '@nestjs/microservices';
// import { PROTO_PACKAGES, PROTO_PATHS } from '@packages/grpc';
import { Logger } from 'nestjs-pino';
import {
  ANIME_SERVICE_EXCHANGE,
  RabbitMqService,
  SEARCH_SERVICE_QUEUES,
} from '@packages/messaging';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const rabbitMqService = app.get(RabbitMqService);

  app.useLogger(app.get(Logger));
  app.setGlobalPrefix('/api/v1');

  // app.connectMicroservice<MicroserviceOptions>({
  //   transport: Transport.GRPC,
  //   options: {
  //     package: PROTO_PACKAGES.USER,
  //     protoPath: PROTO_PATHS.USER,
  //     url: 'localhost:5003',
  //   },
  // });

  app.connectMicroservice<MicroserviceOptions>(
    rabbitMqService.getOptionsTopic(SEARCH_SERVICE_QUEUES.SEARCH_QUEUE, false, {
      name: ANIME_SERVICE_EXCHANGE.ANIME_TOPIC,
      type: 'topic',
    }),
  );

  await app.startAllMicroservices();
  await app.listen(process.env.PORT ?? 3004);
}
bootstrap();
