import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { MicroserviceOptions } from '@nestjs/microservices';
import { MEDIA_EVENT, RabbitMqService } from '@packages/messaging';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const rabbitMqService = app.get(RabbitMqService);

  app.connectMicroservice<MicroserviceOptions>(
    rabbitMqService.getOptions(MEDIA_EVENT.UPLOADED, false),
  );

  await app.startAllMicroservices();
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
