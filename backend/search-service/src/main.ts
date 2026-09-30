import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { PROTO_PACKAGES, PROTO_PATHS } from '@packages/grpc-contracts';
import { Logger } from 'nestjs-pino';
import { ANIME_QUEUES, RabbitMqService } from '@packages/messaging';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const rabbitMqService = app.get(RabbitMqService);

  app.useLogger(app.get(Logger));

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.GRPC,
    options: {
      package: PROTO_PACKAGES.USER,
      protoPath: PROTO_PATHS.USER,
      url: 'localhost:5003',
    },
  });

  app.connectMicroservice<MicroserviceOptions>(
    rabbitMqService.getOptions(ANIME_QUEUES.ANIME_EVENT, false),
  );

  await app.startAllMicroservices();
  await app.listen(process.env.PORT ?? 3004);
}
bootstrap();
