import { generateOpenApiSpec } from '@packages/api-docs';
import { AppModule } from './app.module';
import path from 'path';

async function generate() {
  await generateOpenApiSpec({
    appModule: AppModule,
    title: 'Media Service API',
    description: 'Tài liệu API cho Media Service',
    version: '1.0',
    globalPrefix: '/api/v1',
    bearerAuth: true,
    outputPath: [
      path.resolve(__dirname, '../openapi.json'),
      path.resolve(__dirname, '../../../frontend/swaggers/media.openapi.json'),
    ],
  });
}

generate().catch((err) => {
  console.error('Failed to generate OpenAPI for media-service:', err);
  process.exit(1);
});
