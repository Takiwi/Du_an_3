import { generateOpenApiSpec } from '@packages/api-docs';
import { AppModule } from './app.module';
import path from 'path';

async function generate() {
  await generateOpenApiSpec({
    appModule: AppModule,
    title: 'Stream Service API',
    description: 'Tài liệu API cho Stream Service',
    version: '1.0',
    globalPrefix: '/api/v1',
    outputPath: [
      path.resolve(__dirname, '../openapi.json'),
      path.resolve(__dirname, '../../../frontend/swaggers/stream.openapi.json'),
    ],
  });
}

generate().catch((err) => {
  console.error('Failed to generate OpenAPI for stream-service:', err);
  process.exit(1);
});
