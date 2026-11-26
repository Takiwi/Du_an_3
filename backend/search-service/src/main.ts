import { ValidationError, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions } from '@nestjs/microservices';
import {
  ANIME_SERVICE_EXCHANGE,
  RabbitMqService,
  SEARCH_SERVICE_QUEUES,
} from '@packages/messaging';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app.module';
import { ValidationFieldException } from './presentation/errors/validationField.error';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const rabbitMqService = app.get(RabbitMqService);

  app.useLogger(app.get(Logger));
  app.setGlobalPrefix('/api/v1');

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
void bootstrap();
