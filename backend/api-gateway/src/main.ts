import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import { Logger } from 'nestjs-pino';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bodyParser: false,
    bufferLogs: true,
  });

  app.useLogger(app.get(Logger));
  app.use(cookieParser());
  app.set('trust proxy', 1);

  // router
  app.setGlobalPrefix('/api/v1');

  // Cấu hình tài liệu OpenAPI
  const config = new DocumentBuilder()
    .setTitle('API Gateway')
    .setDescription('Tài liệu API cho API Gateway')
    .setVersion('1.0')
    .build();

  // Tạo document
  const document = SwaggerModule.createDocument(app, config);

  // Khởi tạo đường dẫn Swagger UI
  SwaggerModule.setup('api', app, document);

  await app.listen(process.env.PORT ?? 3007);
}
bootstrap();
