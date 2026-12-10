import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import cookieParser from 'cookie-parser';
import { MicroserviceOptions } from '@nestjs/microservices';
import { Logger } from 'nestjs-pino';
import { ValidationError, ValidationPipe } from '@nestjs/common';
import { ValidationFieldException } from './presentation/errors/validationField.error';
import '@packages/common';
import {
  ANIME_SERVICE_EXCHANGE,
  AUTH_SERVICE_EXCHANGE,
  AUTH_SERVICE_QUEUES,
  MEDIA_SERVICE_EXCHANGE,
  RabbitMqService,
  USER_SERVICE_QUEUES,
} from '@packages/messaging';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const rabbitMqService = app.get(RabbitMqService);

  app.useLogger(app.get(Logger));
  app.use(cookieParser());

  // router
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

  // Rabbitmq
  app.connectMicroservice<MicroserviceOptions>(
    rabbitMqService.getOptionsTopic(AUTH_SERVICE_QUEUES.AUTH_QUEUE, false, {
      name: AUTH_SERVICE_EXCHANGE.AUTH_TOPIC,
      type: 'topic',
    }),
  );

  app.connectMicroservice<MicroserviceOptions>(
    rabbitMqService.getOptionsTopic(USER_SERVICE_QUEUES.USER_QUEUE, false, {
      name: ANIME_SERVICE_EXCHANGE.ANIME_TOPIC,
      type: 'topic',
    }),
  );

  app.connectMicroservice<MicroserviceOptions>(
    rabbitMqService.getOptionsTopic(USER_SERVICE_QUEUES.USER_QUEUE, false, {
      name: MEDIA_SERVICE_EXCHANGE.MEDIA_FANOUT,
      type: 'fanout',
    }),
  );

  await app.startAllMicroservices();
  await app.listen(process.env.PORT ?? 3003);
}
bootstrap();
