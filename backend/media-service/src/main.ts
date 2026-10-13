import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from 'nestjs-pino';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  app.enableShutdownHooks();

  // logging
  app.useLogger(app.get(Logger));

  // router
  app.setGlobalPrefix('/api/v1');

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
